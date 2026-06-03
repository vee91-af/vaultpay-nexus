"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Gatekeeper from '../../components/Gatekeeper';

export default function AdminDashboard() {
  const router = useRouter();
  const [invoices, setInvoices] = useState([]);
  const [stats, setStats] = useState({ total: 0, collected: 0, outstanding: 0 });
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal & Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientId, setClientId] = useState('CL_01');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await fetch('/api/vault/invoices', {
        headers: {
          'x-user-role': 'Admin',
          'x-user-id': 'ADMIN_EVELYN'
        }
      });
      const data = await response.json();
      if (data.invoices) {
        setInvoices(data.invoices);
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch admin invoices:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('nexus_user_session');
    router.push('/');
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    if (!amount || Number(amount) <= 0) {
      setErrorMessage('Please enter a valid amount greater than zero.');
      setIsSubmitting(false);
      return;
    }

    if (!description.trim()) {
      setErrorMessage('Description of services is required.');
      setIsSubmitting(false);
      return;
    }

    let clientName = 'Acme Corp';
    let clientEmail = 'client-acme@nexus.com';
    if (clientId === 'CL_02') {
      clientName = 'Global Tech Solutions';
      clientEmail = 'client-global@nexus.com';
    }

    try {
      const response = await fetch('/api/vault/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'Admin',
          'x-user-id': 'ADMIN_EVELYN',
        },
        body: JSON.stringify({
          clientId,
          clientName,
          clientEmail,
          amount: Number(amount),
          description,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create invoice');
      }

      // Reset Form State
      setAmount('');
      setDescription('');
      setIsModalOpen(false);
      await fetchInvoices(); 
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Gatekeeper allowedRole="Admin">
      <main className="min-h-screen bg-[#020617] p-8 text-slate-100 font-sans">
        <div className="max-w-6xl mx-auto space-y-8">
          <header className="flex justify-between items-end border-b border-slate-800 pb-6">
            <div>
              <h1 className="text-3xl font-black tracking-tighter">FINANCIAL CORE</h1>
              <p className="text-slate-500 font-mono text-[10px] mt-1">NEXUS_ADMIN_SESSION_ACTIVE // EVELYN_CROFT</p>
            </div>
            <button 
              onClick={handleLogout}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-4 py-2 rounded-lg font-bold border border-slate-700 transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </header>

          {/* Revenue Statistics Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-slate-800 bg-slate-900/20 p-6 rounded-xl space-y-1">
              <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">Total Invoiced</p>
              <p className="text-2xl font-mono text-indigo-400 font-bold">${stats.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="border border-slate-800 bg-slate-900/20 p-6 rounded-xl space-y-1">
              <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">Collected Revenue</p>
              <p className="text-2xl font-mono text-emerald-400 font-bold">${stats.collected.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="border border-slate-800 bg-slate-900/20 p-6 rounded-xl space-y-1">
              <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">Outstanding Balance</p>
              <p className="text-2xl font-mono text-amber-500 font-bold">${stats.outstanding.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </div>
          </section>

          {/* Master Registry Table and Accounts */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 border border-slate-800 bg-slate-900/40 p-6 rounded-xl space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">Master Billing Registry</h3>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded font-bold shadow-lg shadow-indigo-900/10 transition-all cursor-pointer"
                >
                  Generate Invoice
                </button>
              </div>

              {isLoading ? (
                <div className="text-slate-500 text-center py-8 font-mono text-xs">LOADING MASTER REGISTRY...</div>
              ) : invoices.length === 0 ? (
                <div className="text-slate-500 text-center py-8 font-mono text-xs">NO INVOICES RECORDED</div>
              ) : (
                <div className="space-y-3">
                  {invoices.map(invoice => (
                    <div 
                      key={invoice.id} 
                      onClick={() => router.push(`/dashboard/invoice/${invoice.id}`)}
                      className="flex justify-between items-center bg-slate-950 p-4 rounded-lg border border-slate-800/60 hover:border-slate-700 transition-all cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-200">{invoice.clientName}</p>
                          <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            invoice.status === 'paid' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                          }`}>
                            {invoice.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{invoice.id} // {invoice.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500 uppercase tracking-wider">Amount</p>
                        <p className="text-slate-300 font-mono text-sm font-bold">${Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Clients Summary panel */}
            <div className="border border-slate-800 bg-slate-900/40 p-6 rounded-xl space-y-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-2">Registered Accounts</h3>
              <div className="space-y-4">
                <div className="bg-slate-950 p-4 rounded border border-slate-900 space-y-1">
                  <p className="text-xs font-bold text-slate-300">Acme Corp</p>
                  <p className="text-[10px] text-slate-500 font-mono">ID: CL_01</p>
                  <p className="text-[10px] text-slate-500 font-mono">EMAIL: client-acme@nexus.com</p>
                </div>
                <div className="bg-slate-950 p-4 rounded border border-slate-900 space-y-1">
                  <p className="text-xs font-bold text-slate-300">Global Tech Solutions</p>
                  <p className="text-[10px] text-slate-500 font-mono">ID: CL_02</p>
                  <p className="text-[10px] text-slate-500 font-mono">EMAIL: client-global@nexus.com</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Modal dialog block */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black tracking-tight uppercase">Generate Invoice Record</h3>
                  <p className="text-slate-500 text-xs font-mono">NEXUS_BILLING_SYSTEM</p>
                </div>
                <button 
                  onClick={() => { setIsModalOpen(false); setErrorMessage(''); }}
                  className="text-slate-500 hover:text-slate-300 text-xl font-bold cursor-pointer"
                >
                  &times;
                </button>
              </div>

              {errorMessage && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs font-semibold">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleCreateInvoice} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs uppercase font-bold text-slate-400 tracking-wider">Client Profile</label>
                  <select
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-slate-300 focus:outline-none focus:border-indigo-500 text-sm cursor-pointer"
                  >
                    <option value="CL_01">Acme Corp (CL_01)</option>
                    <option value="CL_02">Global Tech Solutions (CL_02)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs uppercase font-bold text-slate-400 tracking-wider">Services Amount (USD)</label>
                  <input
                    type="number"
                    placeholder="5000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-slate-300 focus:outline-none focus:border-indigo-500 text-sm font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs uppercase font-bold text-slate-400 tracking-wider">Description of Work</label>
                  <textarea
                    placeholder="B2B Architecture Design Strategy & Implementation Review"
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-slate-300 focus:outline-none focus:border-indigo-500 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white py-3 rounded-lg font-bold transition-all shadow-lg shadow-indigo-900/10 cursor-pointer"
                >
                  {isSubmitting ? 'Recording Invoice...' : 'Generate New Invoice'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </Gatekeeper>
  );
}