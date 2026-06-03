"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardIndex() {
  const router = useRouter();

  useEffect(() => {
    const sessionStr = localStorage.getItem('nexus_user_session');
    if (!sessionStr) {
      router.replace('/');
      return;
    }

    try {
      const session = JSON.parse(sessionStr);
      const query = window.location.search; // Preserve query parameters like paid_invoice
      
      if (session.role === 'Admin') {
        router.replace(`/dashboard/admin${query}`);
      } else if (session.role === 'Client') {
        router.replace(`/dashboard/client${query}`);
      } else {
        router.replace('/');
      }
    } catch (e) {
      console.error(e);
      router.replace('/');
    }
  }, [router]);

  return (
    <main className="min-h-screen bg-[#020617] flex items-center justify-center">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-mono text-sm">LOADING FINANCIAL INTERFACE...</p>
      </div>
    </main>
  );
}
