'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { trackConversion } from '@/lib/analytics';

interface SiteHeaderProps {
  resamaniaUrl: string;
}

const NAV_LINKS = [
  { label: 'Disciplines', href: '/#disciplines' },
  { label: 'Planning', href: '/#planning' },
  { label: "Boxin'Kids", href: '/#boxin-kids' },
  { label: 'Tarifs', href: '/#tarifs' },
  { label: 'Entreprises', href: '/#entreprises' },
  { label: 'Contact', href: '/#formulaire-contact' },
];

export default function SiteHeader({ resamaniaUrl }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0A0A0B]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] sm:h-[74px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Logo */}
        <Link
          href="/"
          className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E1431E] rounded-sm"
        >
          <img
            src="/assets/aistudio/Logo-VA_327df444.png"
            alt="Victory Academy — Sports de contact · Fitness"
            referrerPolicy="no-referrer"
            className="h-[50px] sm:h-[55px] w-auto object-contain shrink-0"
          />
        </Link>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-3.5 lg:gap-6"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs lg:text-sm font-medium text-white/80 hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: CTAs */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={resamaniaUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackConversion('click_trial_booking', { location: 'header' })
            }
            className="hidden sm:inline-flex items-center justify-center px-3.5 lg:px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-white rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            M&apos;inscrire
          </a>

          <button
            type="button"
            disabled
            aria-disabled="true"
            className="hidden sm:inline-flex items-center justify-center px-3.5 lg:px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#0A0A0B] border border-[#b38849] text-white rounded-md opacity-75 cursor-not-allowed whitespace-nowrap shrink-0"
          >
            Me connecter
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/15 text-white hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#151518] border-b border-white/10 px-4 py-4 space-y-2">
          <nav aria-label="Menu mobile" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-white/90 hover:text-white hover:bg-white/5 rounded-md transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-2">
            <a
              href={resamaniaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackConversion('click_trial_booking', {
                  location: 'mobile_menu',
                });
                setMobileOpen(false);
              }}
              className="w-full inline-flex items-center justify-center px-4 py-3 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-white rounded-md transition-colors"
            >
              M&apos;inscrire
            </a>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="w-full inline-flex items-center justify-center px-4 py-3 text-xs font-semibold uppercase tracking-wider bg-[#0A0A0B] border border-[#b38849] text-white rounded-md opacity-75 cursor-not-allowed"
            >
              Me connecter
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
