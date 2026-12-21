import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, MapPin, ShieldCheck } from 'lucide-react';
import { getClubData } from '@/lib/club-store';
import SiteHeader from '@/components/SiteHeader';
import FaqContactFooter from '@/components/FaqContactFooter';

export const dynamic = 'force-dynamic';

interface DisciplinePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DisciplinePageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getClubData();
  const discipline = data.disciplines.find((d) => d.slug === slug);

  if (!discipline) {
    return {
      title: 'Discipline introuvable',
    };
  }

  return {
    title: `${discipline.name} à Serris – Val d'Europe`,
    description: `${discipline.shortDescription} Cours encadrés en petits groupes au 7 Boulevard Robert Thiboust à Serris. Séance d'essai gratuite.`,
  };
}

export default async function DisciplineDetailPage({
  params,
}: DisciplinePageProps) {
  const { slug } = await params;
  const data = await getClubData();
  const discipline = data.disciplines.find((d) => d.slug === slug);

  if (!discipline) {
    notFound();
  }

  const otherDisciplines = data.disciplines.filter((d) => d.slug !== slug);

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0B] text-white">
      <SiteHeader resamaniaUrl={data.clubInfo.resamaniaUrl} />

      <main className="flex-1">
        {/* Hero Discipline */}
        <section className="relative border-b border-white/10 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <Link
              href="/#disciplines"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/70 hover:text-white mb-8 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Toutes les disciplines</span>
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#C49A45] mb-3">
                  {discipline.level} · {discipline.duration} ·{' '}
                  {discipline.maxCapacity}
                </p>

                <h1
                  className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight text-white leading-[0.98] mb-5"
                  style={{ textWrap: 'balance' }}
                >
                  {discipline.name} à Serris
                </h1>

                <p className="text-base sm:text-lg text-white/80 leading-relaxed mb-8">
                  {discipline.fullDescription}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={discipline.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
                  >
                    <span>Réserver ma séance d’essai</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <Link
                    href="/#tarifs"
                    className="inline-flex items-center justify-center px-6 py-4 text-xs sm:text-sm font-semibold uppercase tracking-wider border border-white/25 hover:border-white text-white rounded-md transition-colors whitespace-nowrap"
                  >
                    Voir les tarifs
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[4/3] lg:h-full rounded-xl overflow-hidden border border-white/10 bg-[#151518]">
                  <img
                    src={discipline.image}
                    alt={discipline.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits & Equipment */}
        <section className="bg-[#F7F7F5] text-[#0A0A0B] py-16 lg:py-24 border-b border-black/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-white border border-black/10 rounded-xl p-8">
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-6">
                Ce que vous travaillez en séance
              </h2>
              <ul className="space-y-4">
                {discipline.benefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-[#0A0A0B]/85">
                    <Check className="w-5 h-5 text-[#E1431E] shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-black/10 rounded-xl p-8 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-6">
                  Équipement & infos pratiques
                </h2>
                <ul className="space-y-4 mb-8">
                  {discipline.equipmentNeeded.map((eq, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-[#0A0A0B]/85">
                      <ShieldCheck className="w-5 h-5 text-[#C49A45] shrink-0 mt-0.5" />
                      <span>{eq}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-black/10 flex items-start gap-3 text-sm text-[#0A0A0B]/70">
                <MapPin className="w-4 h-4 text-[#E1431E] shrink-0 mt-0.5" />
                <span>
                  {data.clubInfo.address}, {data.clubInfo.postalCode}{' '}
                  {data.clubInfo.city} · {data.clubInfo.parkingInfo}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Cross-linking other disciplines */}
        <section className="bg-[#151518] text-white py-16 lg:py-20 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight mb-8">
              Découvrir nos autres disciplines
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {otherDisciplines.map((other) => (
                <Link
                  key={other.slug}
                  href={`/disciplines/${other.slug}`}
                  className="bg-[#0A0A0B] border border-white/10 hover:border-white/30 rounded-xl p-5 flex items-center justify-between gap-4 transition-colors"
                >
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase tracking-tight text-white">
                      {other.name}
                    </h3>
                    <p className="text-xs text-white/60 mt-1">{other.level}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#C49A45] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <FaqContactFooter
        clubInfo={data.clubInfo}
        disciplines={data.disciplines}
        faqs={data.faqs.slice(0, 5)}
      />
    </div>
  );
}
