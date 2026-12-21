import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import { getClubData } from '@/lib/club-store';

export const metadata: Metadata = {
  title: 'Politique de confidentialité',
  description:
    'Politique de confidentialité et gestion des données personnelles RGPD de Victory Academy Serris.',
};

export default async function PolitiqueConfidentialitePage() {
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
          Politique de confidentialité (RGPD)
        </h1>

        <div className="space-y-8 text-sm sm:text-base text-white/80 leading-relaxed">
          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              1. Données collectées
            </h2>
            <p>
              Les informations recueillies via le formulaire de contact (nom, prénom, e-mail, numéro de téléphone, discipline souhaitée et message) sont strictement destinées au traitement de votre demande par l’équipe de Victory Academy.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              2. Finalité et durée de conservation
            </h2>
            <p>
              Vos données ne sont ni cédées ni vendues à des tiers. Elles sont conservées uniquement pendant la durée nécessaire au suivi de votre prise de contact ou de votre demande d’inscription.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              3. Gestion des cookies
            </h2>
            <p>
              Ce site utilise des traceurs strictement nécessaires à son fonctionnement et, sous réserve de votre consentement explicite via le bandeau cookies, des outils de mesure d’audience anonymisés (Google Analytics 4). Vous pouvez modifier votre choix à tout moment depuis le lien « Gestion des cookies » en pied de page.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold uppercase text-white mb-2">
              4. Vos droits
            </h2>
            <p>
              Conformément au RGPD, vous disposez d’un droit d’accès, de rectification, d’opposition et de suppression de vos données en écrivant à{' '}
              <a
                href={`mailto:${clubInfo.email}`}
                className="text-[#C49A45] underline"
              >
                {clubInfo.email}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
