import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import { getClubData } from '@/lib/club-store';

export const metadata: Metadata = {
  title: 'Conditions Générales de Vente',
  description:
    'Conditions générales de vente et modalités d’inscription et d’annulation de Victory Academy Serris.',
};

export default async function CgvPage() {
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
          Conditions Générales de Vente
        </h1>

        <div className="space-y-8 text-sm sm:text-base text-white/80 leading-relaxed">
          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              1. Formules et inscriptions
            </h2>
            <p>
              Victory Academy propose des séances d’essai gratuites, des packs de crédits sans engagement (soumis à la cotisation annuelle de 30 €), des abonnements mensuels, des formules annuelles jeunes Boxin’Kids et des prestations de coaching personnalisé.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              2. Réservation et annulation des séances
            </h2>
            <p>
              La réservation s’effectue via la plateforme membre Résamania ({clubInfo.resamaniaUrl}). Toute annulation réalisée au moins 24 heures avant le début du cours est sans frais et entraîne le recrédit automatique de la séance.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              3. Conditions complètes
            </h2>
            <p>
              Les conditions contractuelles détaillées de chaque formule sont consultables et validées lors de la souscription sur Résamania ou directement à l’accueil du club ({clubInfo.address}, {clubInfo.postalCode} {clubInfo.city}).
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
