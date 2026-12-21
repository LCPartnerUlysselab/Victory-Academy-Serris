import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import GoogleDriveWorkspace from '@/components/GoogleDriveWorkspace';

export const metadata: Metadata = {
  title: 'Espace Google Drive — Victory Academy',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DrivePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white">
      <header className="bg-[#151518] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/70 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retour au site</span>
            </Link>
            <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
              Espace Google Drive · Victory Academy
            </h1>
          </div>

          <Link
            href="/admin"
            className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-white/20 hover:border-[#b38849] text-white rounded-md transition-colors"
          >
            Administration du club
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <GoogleDriveWorkspace />
      </main>
    </div>
  );
}
