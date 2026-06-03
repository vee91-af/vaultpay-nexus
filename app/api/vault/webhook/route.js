import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getInvoice, updateInvoice } from '../../../../lib/db';
import { generateInvoicePdf } from '../../../../lib/pdf-generator';
import { sendInvoiceEmail } from '../../../../lib/email-sender';

export async function POST(req) {
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = process.env.NEXUS_STRIPE_WEBHOOK_SECRET;
  const stripeKey = process.env.NEXUS_STRIPE_SECRET;

  let event;

  try {
    const rawBody = await req.text();

    if (webhookSecret && signature) {
      if (!stripeKey) {
        throw new Error('NEXUS_STRIPE_SECRET environment variable is missing.');
      }
      // Initialize Stripe only when verifying a real signature at runtime
      const stripe = new Stripe(stripeKey);
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } else {
      console.warn('⚠️ Webhook Secret or Signature missing. Parsing body directly for local development.');
      event = JSON.parse(rawBody);
    }
  } catch (err) {
    console.error('Webhook payload parsing or verification failed:', err.message);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const invoiceId = session.metadata?.invoiceId;

    if (!invoiceId) {
      console.error('Webhook Error: Missing invoiceId in Stripe session metadata.');
      return NextResponse.json({ received: true, error: 'No invoiceId in metadata' });
    }

    console.log(`💳 Webhook Event: Received payment confirmation for Invoice #${invoiceId}`);

    const updatedInvoice = updateInvoice(invoiceId, {
      status: 'paid',
      paidAt: new Date().toISOString(),
    });

    if (!updatedInvoice) {
      console.error(`Webhook Error: Invoice #${invoiceId} not found in local database.`);
      return NextResponse.json({ received: true, error: 'Invoice not found' });
    }

    try {
      console.log(`📄 Webhook Event: Generating receipt PDF for Invoice #${invoiceId}...`);
      const pdfBuffer = await generateInvoicePdf(updatedInvoice);

      console.log(`✉️ Webhook Event: Dispatching notification email to ${updatedInvoice.clientEmail}...`);
      const emailResult = await sendInvoiceEmail(updatedInvoice, pdfBuffer);

      console.log(`✅ Webhook Event: Invoice #${invoiceId} processing completed successfully.`, emailResult);
    } catch (err) {
      console.error('⚠️ Webhook completed payment update, but document/email pipeline failed:', err);
    }
  }

  return NextResponse.json({ received: true });
}
