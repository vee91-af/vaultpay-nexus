import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getInvoice } from '../../../../lib/db';

export async function POST(req) {
  try {
    const { invoiceId } = await req.json();
    
    const invoice = getInvoice(invoiceId);
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }
    
    if (invoice.status === 'paid') {
      return NextResponse.json({ error: 'Invoice already paid' }, { status: 400 });
    }

    const amountInCents = Math.round(Number(invoice.amount) * 100);
    const stripeKey = process.env.NEXUS_STRIPE_SECRET;

    if (!stripeKey || stripeKey.startsWith('mk_')) {
      const mockSessionUrl = `${process.env.NEXT_PUBLIC_VAULT_URL}/dashboard?session_id=mock_session_${Date.now()}&paid_invoice=${invoice.id}`;
      return NextResponse.json({ sessionUrl: mockSessionUrl });
    }

    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Invoice #${invoice.id}`,
              description: invoice.description,
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_VAULT_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}&paid_invoice=${invoice.id}`,
      cancel_url: `${process.env.NEXT_PUBLIC_VAULT_URL}/dashboard/invoice/${invoice.id}`,
      metadata: {
        invoiceId: invoice.id,
      },
    });

    return NextResponse.json({ sessionUrl: session.url });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: 'Gateway Handshake Failed' }, { status: 500 });
  }
}