import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import { getClubData } from '@/lib/club-store';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: 'Mentions légales du club Victory Academy à Serris – Val d’Europe.',
};

export default async function MentionsLegalesPage() {
  const data = await getClubData();
  const { clubInfo } = data;

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0B] text-white">
      <SiteHeader resamaniaUrl={clubInfo.resamaniaUrl} />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/65 hover:text-white mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour à l’accueil</span>
        </Link>

        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight mb-8">
          Mentions légales
        </h1>

        <div className="space-y-8 text-sm sm:text-base text-white/80 leading-relaxed">
          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              1. Éditeur du site
            </h2>
            <p>
              Le présent site est édité par <strong>{clubInfo.name}</strong>,
              club de boxe, fitness et préparation physique situé au{' '}
              {clubInfo.address}, {clubInfo.postalCode} {clubInfo.city}.
            </p>
            <p className="mt-2">
              Téléphones : {clubInfo.phonePrimary} / {clubInfo.phoneSecondary}
              <br />
              Adresse e-mail : {clubInfo.email}
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              2. Réservations et espace membre
            </h2>
            <p>
              Les inscriptions, achats de crédits, abonnements et réservations de cours s’effectuent via la plateforme tierce officielle Résamania (member.resamania.com/victoryacademy).
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              3. Propriété intellectuelle
            </h2>
            <p>
              L’ensemble des contenus présents sur ce site (marque Victory Academy, logo, photographies des coachs et installations, textes) est protégé par le droit de la propriété intellectuelle. Toute reproduction sans autorisation préalable est interdite.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
