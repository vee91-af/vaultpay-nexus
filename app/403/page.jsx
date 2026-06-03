"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function UnauthorizedPage() {
  const router = useRouter();
  const [timestamp, setTimestamp] = useState('');

  useEffect(() => {
    setTimestamp(new Date().toISOString());
  }, []);

  return (
    <main className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-slate-100 font-sans">
      <div className="max-w-md w-full border border-red-950/40 bg-slate-900/40 p-8 rounded-2xl text-center space-y-6 shadow-2xl backdrop-blur-md">
        <div className="inline-flex p-4 bg-red-500/10 rounded-full text-red-500 border border-red-500/20 animate-pulse">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-black tracking-tight text-red-500 uppercase">Access Denied</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Your current security credentials do not grant access to this administrative routing. This attempt has been logged for Evelyn Croft.
          </p>
        </div>

        <div className="font-mono text-xs bg-slate-950 p-4 rounded-lg border border-slate-800 text-left text-slate-500 space-y-1">
          <p className="text-red-400/80">SYSTEM_LOG: SECURITY_EXCEPTION</p>
          <p>AUDIT_TARGET: EVELYN_CROFT_REPORT</p>
          <p>IDENTITY: CLIENT_ROLE_REJECTED</p>
          <p>TIMESTAMP: {timestamp || 'RETRIEVING...'}</p>
        </div>

        <button 
          onClick={() => router.push('/')}
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 py-3 rounded-lg font-bold transition-all border border-slate-700 cursor-pointer"
        >
          Return to Portal Login
        </button>
      </div>
    </main>
  );
}
