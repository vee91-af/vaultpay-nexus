"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState('Admin');
  const [clientId, setClientId] = useState('CL_01');
  const [clientName, setClientName] = useState('Acme Corp');
  const [clientEmail, setClientEmail] = useState('client-acme@nexus.com');

  useEffect(() => {
    // Reset any previous sessions on visit
    localStorage.removeItem('nexus_user_session');
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    let session = {};
    if (selectedRole === 'Admin') {
      session = {
        role: 'Admin',
        id: 'ADMIN_EVELYN',
        name: 'Evelyn Croft',
        email: 'evelyn.croft@nexus-corporate.com',
      };
    } else {
      session = {
        role: 'Client',
        id: clientId,
        name: clientName,
        email: clientEmail,
      };
    }

    localStorage.setItem('nexus_user_session', JSON.stringify(session));
    router.push('/dashboard');
  };

  const handleClientChange = (id: string) => {
    setClientId(id);
    if (id === 'CL_01') {
      setClientName('Acme Corp');
      setClientEmail('client-acme@nexus.com');
    } else if (id === 'CL_02') {
      setClientName('Global Tech Solutions');
      setClientEmail('client-global@nexus.com');
    }
  };

  return (
    <main className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-slate-100 font-sans">
      <div className="max-w-md w-full space-y-8 bg-slate-900/30 border border-slate-800/80 p-8 rounded-2xl shadow-2xl backdrop-blur-md">
        <div className="text-center space-y-2">
          <div className="text-[10px] uppercase tracking-widest font-mono text-indigo-500 font-bold">Secure Core Gateway</div>
          <h1 className="text-3xl font-black tracking-tighter text-slate-100">VAULTPAY CORE</h1>
          <p className="text-slate-500 text-xs font-mono">NEXUS CORPORATE SERVICES</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase font-bold text-slate-400 mb-2 tracking-widest">Select Credential Role</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedRole('Admin')}
                  className={`py-3 px-4 rounded-lg font-bold border transition-all text-sm cursor-pointer ${
                    selectedRole === 'Admin'
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-900/20'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Administrator
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('Client')}
                  className={`py-3 px-4 rounded-lg font-bold border transition-all text-sm cursor-pointer ${
                    selectedRole === 'Client'
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-900/20'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  Client Portal
                </button>
              </div>
            </div>

            {selectedRole === 'Client' && (
              <div className="space-y-3">
                <label className="block text-xs uppercase font-bold text-slate-400 mb-1 tracking-widest font-sans">Select Client Profile</label>
                <select
                  value={clientId}
                  onChange={(e) => handleClientChange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-300 focus:outline-none focus:border-indigo-500 text-sm cursor-pointer"
                >
                  <option value="CL_01">Acme Corp (CL_01)</option>
                  <option value="CL_02">Global Tech Solutions (CL_02)</option>
                </select>

                <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-905 font-mono text-[10px] text-slate-500 space-y-1">
                  <p>NAME: {clientName}</p>
                  <p>EMAIL: {clientEmail}</p>
                </div>
              </div>
            )}

            {selectedRole === 'Admin' && (
              <div className="bg-slate-950/50 p-3.5 rounded-lg border border-slate-905 font-mono text-[10px] text-slate-500 space-y-1">
                <p>NAME: Evelyn Croft</p>
                <p>TITLE: Chief Financial Officer</p>
                <p>EMAIL: evelyn.croft@nexus-corporate.com</p>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-lg font-bold transition-all shadow-lg shadow-indigo-900/20 cursor-pointer"
          >
            Authenticate Session
          </button>
        </form>

        <footer className="text-center text-[10px] text-slate-600 font-mono">
          NEXUS_VAULT_GATE_v2.0.6 // NY_USA
        </footer>
      </div>
    </main>
  );
}