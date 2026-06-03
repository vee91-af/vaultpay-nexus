"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Gatekeeper from '../../components/Gatekeeper';
import Link from 'next/link';

export default function ClientDashboard() {
  const router = useRouter();
  const [invoices, setInvoices] = useState([]);
  const [clientSession, setClientSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const sessionStr = localStorage.getItem('nexus_user_session');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        setClientSession(session);
        
        // Check for sandbox checkout completion redirect
        const params = new URLSearchParams(window.location.search);
        const paidInvoiceId = params.get('paid_invoice');
        const sessionId = params.get('session_id');

        if (paidInvoiceId && sessionId && sessionId.startsWith('mock_')) {
          triggerMockWebhook(paidInvoiceId, session);
        } else {
          fetchClientInvoices(session);
        }
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  const triggerMockWebhook = async (invoiceId, session) => {
    setIsLoading(true);
    try {
      console.log(`[Demo Sandbox] Dispatching simulated payment webhook for Invoice #${invoiceId}`);
      const response = await fetch('/api/vault/webhook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'checkout.session.completed',
          data: {
            object: {
              metadata: {
                invoiceId: invoiceId,
              },
            },
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Local webhook simulation failed');
      }

      // Clean query parameters from navigation bar
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (err) {
      console.error('Mock webhook execution failed:', err);
    } finally {
      fetchClientInvoices(session);
    }
  };

  const fetchClientInvoices = async (session) => {
    try {
      const response = await fetch('/api/vault/invoices', {
        headers: {
          'x-user-role': session.role,
          'x-user-id': session.id,
        }
      });
      const data = await response.json();
      if (data.invoices) {
        setInvoices(data.invoices);
      }
    } catch (err) {
      console.error('Failed to load invoices:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('nexus_user_session');
    router.push('/');
  };

  // Compute Outstanding and Paid totals
  const unpaidTotal = invoices
    .filter(inv => inv.status === 'pending')
    .reduce((sum, inv) => sum + Number(inv.amount), 0);

  const paidTotal = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + Number(inv.amount), 0);

  return (
    <Gatekeeper allowedRole="Client">
      <main className="min-h-screen bg-[#020617] p-8 text-slate-100 font-sans">
        <div className="max-w-6xl mx-auto space-y-8">
          <header className="flex justify-between items-end border-b border-slate-800 pb-6">
            <div>
              <h1 className="text-3xl font-black tracking-tighter">CLIENT PORTAL</h1>
              <p className="text-slate-500 font-mono text-[10px] mt-1">
                SECURE_VAULT // {clientSession?.name?.toUpperCase() || 'UNKNOWN_CLIENT'}
              </p>
            </div>
            <button 
              onClick={handleLogout}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-4 py-2 rounded-lg font-bold border border-slate-700 transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </header>

          {/* Account Balances */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-slate-800/80 bg-slate-900/20 p-6 rounded-xl space-y-2">
              <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">Outstanding Balance</p>
              <p className="text-3xl font-mono text-indigo-400 font-bold">${unpaidTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="border border-slate-800/80 bg-slate-900/20 p-6 rounded-xl space-y-2">
              <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">Paid Invoices (YTD)</p>
              <p className="text-3xl font-mono text-emerald-400 font-bold">${paidTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </div>
          </section>

          {/* Invoices List */}
          <section className="border border-slate-800 bg-slate-900/40 p-6 rounded-xl">
            <h3 className="text-sm font-bold text-slate-300 mb-6 uppercase tracking-widest">Billing History</h3>
            
            {isLoading ? (
              <div className="text-slate-500 text-center py-8 font-mono text-xs">RETRIEVING RECORD ARCHIVES...</div>
            ) : invoices.length === 0 ? (
              <div className="text-slate-500 text-center py-8 font-mono text-xs">NO BILLING RECORDS FOUND</div>
            ) : (
              <div className="space-y-4">
                {invoices.map(invoice => (
                  <div 
                    key={invoice.id} 
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-950 p-5 rounded-lg border border-slate-800/60 hover:border-slate-700 transition-all gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-200">Invoice #{invoice.id}</span>
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                          invoice.status === 'paid' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        }`}>
                          {invoice.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{invoice.description}</p>
                      <p className="text-[10px] text-slate-600 font-mono">Created: {new Date(invoice.createdAt).toLocaleDateString()}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6 border-t sm:border-t-0 border-slate-900 pt-3 sm:pt-0">
                      <div className="sm:text-right">
                        <p className="text-xs text-slate-500 uppercase tracking-widest">Amount</p>
                        <p className="text-slate-200 font-mono text-sm font-bold">${Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                      </div>
                      <Link 
                        href={`/dashboard/invoice/${invoice.id}`}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2.5 rounded font-bold shadow-md shadow-indigo-900/10 hover:shadow-indigo-900/20 transition-all cursor-pointer text-center"
                      >
                        {invoice.status === 'paid' ? 'View Receipt' : 'Pay Invoice'}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </Gatekeeper>
  );
}
