"use client";
import { useState } from 'react';

export default function PaymentTrigger({ invoiceId, total }) {
  const [isHandshakeActive, setIsHandshakeActive] = useState(false);

  const startVaultCheckout = async () => {
    // Immediately disable button to block concurrent checkout requests (double charge prevention)
    setIsHandshakeActive(true); 

    try {
      const response = await fetch('/api/vault/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ invoiceId }),
      });
      
      const data = await response.json();
      if (data.sessionUrl) {
        // Reroute to secure Stripe Gateway
        window.location.href = data.sessionUrl;
      } else {
        throw new Error(data.error || 'Gateway connection error');
      }
    } catch (err) {
      console.error('Checkout failed:', err);
      alert('Secure Checkout Handshake failed. Please try again or contact Nexus Support.');
      // Re-enable button if handshake failed so they can try again
      setIsHandshakeActive(false); 
    }
  };

  return (
    <button
      onClick={startVaultCheckout}
      disabled={isHandshakeActive}
      className={`px-6 py-3.5 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
        isHandshakeActive 
        ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50' 
        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-900/10 hover:shadow-indigo-900/20'
      }`}
    >
      {isHandshakeActive && (
        <svg className="animate-spin h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {isHandshakeActive ? 'Authorizing Secure Connection...' : `Pay Invoice ($${total})`}
    </button>
  );
}