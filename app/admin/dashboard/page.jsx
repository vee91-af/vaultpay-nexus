"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Gatekeeper from '../../components/Gatekeeper';

export default function AdminDashboardAlias() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/admin');
  }, [router]);

  return (
    <Gatekeeper allowedRole="Admin">
      <main className="min-h-screen bg-[#020617] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 font-mono text-xs">REROUTING ADMIN CONSOLE...</p>
        </div>
      </main>
    </Gatekeeper>
  );
}
