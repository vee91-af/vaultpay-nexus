import nodemailer from 'nodemailer';

export async function sendInvoiceEmail(invoice, pdfBuffer) {
  const user = process.env.NEXUS_EMAIL_USER || process.env.GMAIL_USER || process.env.SMTP_USER;
  const pass = process.env.NEXUS_EMAIL_PASS || process.env.GMAIL_PASS || process.env.SMTP_PASS;
  
  const recipient = invoice.clientEmail;
  const subject = `Receipt for Invoice #${invoice.id} - Nexus Corporate Services`;
  
  const text = `Dear ${invoice.clientName},

Thank you for your payment. This email confirms that we have successfully processed your credit card payment of $${Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} for B2B services:

"${invoice.description}"

Your fully paid receipt has been generated and is attached to this email as a PDF. 

If you have any questions or require additional contract details, please feel free to reach out directly to the billing desk.

Best regards,

Evelyn Croft
Chief Financial Officer
Nexus Corporate Services
New York, NY, USA`;

  const mailOptions = {
    from: `"Nexus Billing" <${user || 'billing@nexus-corporate.com'}>`,
    to: recipient,
    subject: subject,
    text: text,
    attachments: [
      {
        filename: `Nexus_Receipt_${invoice.id}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  };

  // Fallback to console logs if email credentials aren't set in environment
  if (!user || !pass) {
    console.log('\n==================================================');
    console.log('⚠️  EMAIL TRANSMISSION SIMULATION (ENV NOT SET)  ⚠️');
    console.log(`Recipient: ${recipient}`);
    console.log(`Subject:   ${subject}`);
    console.log('--------------------------------------------------');
    console.log(text);
    console.log('--------------------------------------------------');
    console.log(`Attachment: Nexus_Receipt_${invoice.id}.pdf (${pdfBuffer.length} bytes)`);
    console.log('==================================================\n');
    return { simulated: true };
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: user,
      pass: pass,
    },
  });

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email successfully dispatched via SMTP: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('SMTP transmission failed. Logging email output to console:');
    console.error(error);
    
    console.log('\n==================================================');
    console.log(`Recipient: ${recipient} (SMTP FAILED)`);
    console.log(`Subject:   ${subject}`);
    console.log(`Attachment: Nexus_Receipt_${invoice.id}.pdf (${pdfBuffer.length} bytes)`);
    console.log('==================================================\n');
    
    return { success: false, error: error.message };
  }
}
