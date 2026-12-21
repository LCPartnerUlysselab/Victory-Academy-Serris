'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, X } from 'lucide-react';

const CONSENT_KEY = 'va_cookie_consent_v1';

interface ConsentState {
  essential: boolean;
  analytics: boolean;
  updatedAt: string;
}

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);

  useEffect(() => {
    let timer: number | undefined;
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        timer = window.setTimeout(() => setVisible(true), 1200);
      } else {
        const parsed = JSON.parse(saved) as ConsentState;
        timer = window.setTimeout(
          () => setAnalyticsEnabled(Boolean(parsed.analytics)),
          0
        );
      }
    } catch {
      // Ignore storage failures
    }
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const openListener = () => {
      setShowSettings(true);
      setVisible(true);
    };
    window.addEventListener('va-open-cookie-settings', openListener);
    return () => window.removeEventListener('va-open-cookie-settings', openListener);
  }, []);

  const persistConsent = (analytics: boolean) => {
    const state: ConsentState = {
      essential: true,
      analytics,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
      if (typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          analytics_storage: analytics ? 'granted' : 'denied',
        });
      }
    } catch {
      // Ignore
    }
    setAnalyticsEnabled(analytics);
    setShowSettings(false);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed bottom-16 md:bottom-5 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 bg-[#151518] border border-white/15 rounded-xl p-5 shadow-2xl text-white"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <Cookie className="w-4 h-4 text-[#C49A45] shrink-0" />
          <h2 className="text-sm font-semibold tracking-tight">
            Respect de votre vie privée (RGPD)
          </h2>
        </div>
        <button
          type="button"
          onClick={() => persistConsent(false)}
          aria-label="Fermer et refuser les cookies optionnels"
          className="text-white/60 hover:text-white p-1 rounded-md transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-white/75 leading-relaxed mb-4">
        Nous utilisons des cookies techniques essentiels au fonctionnement du site et, avec votre accord, des cookies de mesure d’audience anonymisés (GA4) pour améliorer votre parcours.{' '}
        <Link
          href="/politique-confidentialite"
          className="underline text-[#C49A45] hover:text-white"
        >
          En savoir plus
        </Link>
        .
      </p>

      {showSettings && (
        <div className="mb-4 space-y-2.5 border-t border-white/10 pt-3 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-white">Cookies essentiels</p>
              <p className="text-white/60">Préférences et sécurité du site</p>
            </div>
            <span className="text-[#C49A45] font-medium">Toujours actifs</span>
          </div>
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="font-medium text-white">Mesure d’audience (GA4)</p>
              <p className="text-white/60">Suivi des clics de réservation</p>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#E1431E] rounded"
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => persistConsent(true)}
          className="flex-1 min-w-[120px] px-3 py-2 text-xs font-semibold bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-lg transition-colors whitespace-nowrap"
        >
          Tout accepter
        </button>
        <button
          type="button"
          onClick={() => persistConsent(false)}
          className="px-3 py-2 text-xs font-medium bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors whitespace-nowrap"
        >
          Refuser
        </button>
        {showSettings ? (
          <button
            type="button"
            onClick={() => persistConsent(analyticsEnabled)}
            className="px-3 py-2 text-xs font-medium border border-white/20 hover:border-white/40 text-white rounded-lg transition-colors whitespace-nowrap"
          >
            Enregistrer
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="px-3 py-2 text-xs font-medium text-white/75 hover:text-white underline whitespace-nowrap"
          >
            Personnaliser
          </button>
        )}
      </div>
    </div>
  );
}
