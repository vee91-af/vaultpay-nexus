"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Gatekeeper from '../../../components/Gatekeeper';
import PaymentTrigger from '../../../components/PaymentTrigger';

export default function InvoiceDetail({ params }) {
  const router = useRouter();
  const { id: invoiceId } = React.use(params);
  
  const [invoice, setInvoice] = useState(null);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const sessionStr = localStorage.getItem('nexus_user_session');
    if (sessionStr) {
      try {
        const activeSession = JSON.parse(sessionStr);
        setSession(activeSession);
        fetchInvoiceDetails(activeSession);
      } catch (err) {
        console.error(err);
        router.push('/');
      }
    } else {
      router.push('/');
    }
  }, [invoiceId]);

  const fetchInvoiceDetails = async (activeSession) => {
    try {
      const response = await fetch('/api/vault/invoices', {
        headers: {
          'x-user-role': activeSession.role,
          'x-user-id': activeSession.id,
        }
      });
      
      if (!response.ok) {
        throw new Error('Unauthorized access');
      }

      const data = await response.json();
      const foundInvoice = data.invoices?.find(inv => inv.id === invoiceId);

      if (!foundInvoice) {
        // Strict Security: Redirect to 403 if the invoice is missing or doesn't belong to them
        router.replace('/403');
        return;
      }

      setInvoice(foundInvoice);
    } catch (err) {
      console.error(err);
      router.replace('/403');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePdfDownload = async () => {
    if (!invoice || !session) return;
    setIsDownloading(true);
    try {
      // Pass credentials to PDF generation service
      const response = await fetch(`/api/vault/generate-pdf?id=${invoiceId}`, {
        headers: {
          'x-user-role': session.role,
          'x-user-id': session.id,
        }
      });

      if (!response.ok) {
        throw new Error('Document download rejected.');
      }

      const blob = await response.blob();
      const vaultUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = vaultUrl;
      link.setAttribute('download', `Nexus_Invoice_${invoiceId}.pdf`);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(vaultUrl);
    } catch (err) {
      alert("Document Retrieval Failed. Please contact Nexus Corporate Support.");
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <Gatekeeper>
        <main className="min-h-screen bg-[#020617] flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 font-mono text-xs">DECRYPTING DOCUMENT VAULT...</p>
          </div>
        </main>
      </Gatekeeper>
    );
  }

  if (!invoice) return null;

  return (
    <Gatekeeper>
      <main className="min-h-screen bg-[#020617] p-8 text-slate-100 font-sans">
        <div className="max-w-4xl mx-auto border border-slate-800/80 bg-slate-900/30 rounded-2xl p-10 shadow-2xl space-y-8">
          
          {/* Header */}
          <header className="flex justify-between items-start border-b border-slate-800/60 pb-8">
            <div className="space-y-1">
              <button 
                onClick={() => router.back()}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-mono flex items-center gap-1 mb-3 cursor-pointer bg-transparent border-0"
              >
                &larr; Return to Dashboard
              </button>
              <h1 className="text-3xl font-black tracking-tight">Invoice #{invoice.id}</h1>
              <p className="text-slate-400 text-xs uppercase tracking-widest font-mono">VaultPay Financial Core</p>
            </div>
            
            <button 
              onClick={handlePdfDownload}
              disabled={isDownloading}
              className="text-xs font-bold border border-slate-700 hover:border-slate-500 bg-slate-950 text-slate-300 px-5 py-2.5 rounded-lg transition-all cursor-pointer flex items-center gap-2"
            >
              {isDownloading ? (
                <>
                  <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  Archiving...
                </>
              ) : (
                'Download PDF'
              )}
            </button>
          </header>

          {/* Details Table */}
          <section className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-xs font-mono text-slate-500 border-b border-slate-800/60 pb-6">
              <div>
                <p className="uppercase font-bold text-slate-400">Client Recipient</p>
                <p className="text-sm font-sans font-bold text-slate-300 mt-1">{invoice.clientName}</p>
                <p className="mt-0.5">{invoice.clientEmail}</p>
              </div>
              <div className="text-right">
                <p className="uppercase font-bold text-slate-400">Transaction Status</p>
                <div className="mt-1">
                  <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded ${
                    invoice.status === 'paid' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  }`}>
                    {invoice.status.toUpperCase()}
                  </span>
                </div>
                {invoice.paidAt && (
                  <p className="text-[10px] mt-1">Paid on: {new Date(invoice.paidAt).toLocaleString()}</p>
                )}
              </div>
            </div>

            <div className="py-4 space-y-4">
              <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider">Itemized Services</h3>
              <div className="flex justify-between items-start bg-slate-950 p-6 rounded-lg border border-slate-900">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-200">{invoice.description}</p>
                  <p className="text-xs text-slate-500 font-mono">Contract Term Qty: 1.00</p>
                </div>
                <span className="font-mono text-emerald-400 text-base font-bold">${Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Actions Block */}
            <div className="border-t border-slate-800/60 pt-8 flex justify-between items-center">
              <div className="text-slate-500 text-[10px] font-mono">
                SECURE_DOCUMENT_HASH: {invoice.id}_SHA256
              </div>
              
              {invoice.status === 'pending' ? (
                session?.role === 'Client' ? (
                  <PaymentTrigger invoiceId={invoice.id} total={Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })} />
                ) : (
                  <span className="text-amber-500 text-xs font-mono font-bold uppercase bg-amber-500/5 px-3 py-1.5 rounded border border-amber-500/10">
                    Awaiting Client Payment
                  </span>
                )
              ) : (
                <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/5 px-4 py-2 rounded-lg border border-emerald-500/10 text-sm font-bold font-mono">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  PAID IN FULL
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </Gatekeeper>
  );
}