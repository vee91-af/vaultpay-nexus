import { NextResponse } from 'next/server';
import { getInvoices, createInvoice } from '../../../../lib/db';

export async function GET(req) {
  try {
    const userRole = req.headers.get('x-user-role');
    const userId = req.headers.get('x-user-id');

    if (!userRole) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const allInvoices = getInvoices();

    if (userRole === 'Admin') {
      const total = allInvoices.reduce((sum, inv) => sum + Number(inv.amount), 0);
      const collected = allInvoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + Number(inv.amount), 0);
      const outstanding = total - collected;

      return NextResponse.json({
        invoices: allInvoices,
        stats: { total, collected, outstanding }
      });
    } 
    
    if (userRole === 'Client') {
      if (!userId) {
        return NextResponse.json({ error: 'Client ID required' }, { status: 400 });
      }
      
      const clientInvoices = allInvoices.filter(inv => inv.clientId === userId);
      return NextResponse.json({ invoices: clientInvoices });
    }

    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  } catch (error) {
    console.error('API get invoices error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const userRole = req.headers.get('x-user-role');

    if (userRole !== 'Admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { clientId, clientName, clientEmail, amount, description } = await req.json();

    if (!clientId || !clientName || !clientEmail || !amount || !description) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    if (Number(amount) <= 0) {
      return NextResponse.json({ error: 'Amount must be greater than zero' }, { status: 400 });
    }

    const newInvoice = createInvoice({
      clientId,
      clientName,
      clientEmail,
      amount: Number(amount),
      description,
    });

    return NextResponse.json(newInvoice, { status: 201 });
  } catch (error) {
    console.error('API create invoice error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
