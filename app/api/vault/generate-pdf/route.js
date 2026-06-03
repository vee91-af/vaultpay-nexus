import { NextResponse } from 'next/server';
import { getInvoice } from '../../../../lib/db';
import { generateInvoicePdf } from '../../../../lib/pdf-generator';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Invoice ID is required' }, { status: 400 });
    }

    const userRole = req.headers.get('x-user-role');
    const userId = req.headers.get('x-user-id');

    if (!userRole) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const invoice = getInvoice(id);
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    if (userRole === 'Client' && invoice.clientId !== userId) {
      return NextResponse.json({ error: 'Forbidden. You do not own this invoice.' }, { status: 403 });
    }

    const pdfBuffer = await generateInvoicePdf(invoice);

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Nexus_Invoice_${invoice.id}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('PDF generation route error:', error);
    return NextResponse.json({ error: 'Could not generate document' }, { status: 500 });
  }
}
