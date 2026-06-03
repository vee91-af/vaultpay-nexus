"use client";
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Gatekeeper({ children, allowedRole }) {
  const router = useRouter();
  const [accessGranted, setAccessGranted] = useState(false);

  useEffect(() => {
    const sessionStr = localStorage.getItem('nexus_user_session');

    if (!sessionStr) {
      router.replace('/');
      return;
    }

    try {
      const session = JSON.parse(sessionStr);

      if (allowedRole && session.role !== allowedRole) {
        router.replace('/403');
      } else {
        setAccessGranted(true);
      }
    } catch (e) {
      console.error('Session error, clearing local storage.', e);
      localStorage.removeItem('nexus_user_session');
      router.replace('/');
    }
  }, [allowedRole, router]);

  if (!accessGranted) {
    return <div className="min-h-screen bg-[#020617]" />;
  }

  return <>{children}</>;
}