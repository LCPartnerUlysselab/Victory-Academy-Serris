'use client';

import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Headphones,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { ClubInfo, Discipline, ResamaniaStep } from '@/lib/club-types';
import { trackConversion } from '@/lib/analytics';

interface TrialAndResamaniaSectionProps {
  clubInfo: ClubInfo;
  disciplines: Discipline[];
  resamaniaSteps: ResamaniaStep[];
}

const REASSURANCE_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Plateforme officielle Résamania',
    description:
      'Votre paiement s’effectue exclusivement sur le portail membre officiel utilisé par Victory Academy.',
  },
  {
    icon: Lock,
    title: 'Sécurisation des transactions',
    description:
      'Échanges chiffrés et règlement protégé lors de la souscription de votre abonnement ou pack de crédits.',
  },
  {
    icon: CheckCircle2,
    title: 'Confirmation de l’inscription',
    description:
      'Validation instantanée de votre dossier et activation rapide de vos accès aux cours collectifs.',
  },
  {
    icon: UserCheck,
    title: 'Accès à l’espace personnel',
    description:
      'Retrouvez à tout moment vos formules actives, votre solde de crédits et votre historique.',
  },
  {
    icon: CalendarCheck,
    title: 'Gestion des réservations',
    description:
      'Réservez et modifiez vos séances en autonomie, avec annulation gratuite jusqu’à 24h avant le cours.',
  },
  {
    icon: Headphones,
    title: 'Assistance de l’équipe',
    description:
      'Nos coachs et notre équipe d’accueil à Serris vous accompagnent par téléphone, WhatsApp ou sur place.',
  },
];

export default function TrialAndResamaniaSection({
  clubInfo,
  disciplines,
  resamaniaSteps,
}: TrialAndResamaniaSectionProps) {
  return (
    <>
      {/* BLOC 4 – RÉSERVER UNE SÉANCE D'ESSAI */}
      <section className="relative bg-[#151518] text-white overflow-hidden border-b border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[480px]">
            <img
              src={clubInfo.trialImage}
              alt="Coachs Victory Academy à Serris accueillant un adhérent pour une séance d’essai offerte"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#151518] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#151518]"
            />
          </div>

          <div className="lg:col-span-6 px-6 sm:px-10 lg:px-14 py-14 lg:py-20 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E1431E] mb-3">
              03. Séance d’essai gratuite
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] mb-5"
              style={{ textWrap: 'balance' }}
            >
              {clubInfo.trialTitle}
            </h2>
            <p className="text-base text-white/80 leading-relaxed mb-8 max-w-xl">
              {clubInfo.trialText}
            </p>

            <div className="mb-8">
              <a
                href={clubInfo.resamaniaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversion('click_trial_booking', {
                    location: 'trial_banner',
                  })
                }
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
              >
                <span>Je réserve mon essai gratuit</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="pt-6 border-t border-white/10">
              <p className="text-xs font-medium text-white/60 mb-3">
                Réserver directement une discipline sur Résamania :
              </p>
              <div className="flex flex-wrap gap-2">
                {disciplines.map((d) => (
                  <a
                    key={d.slug}
                    href={d.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackConversion('click_trial_booking', {
                        location: `trial_quick_${d.slug}`,
                      })
                    }
                    className="px-3 py-1.5 text-xs font-medium bg-white/5 hover:bg-white/15 border border-white/15 text-white rounded-md transition-colors whitespace-nowrap"
                  >
                    {d.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOC 5 – COMMENT S'INSCRIRE SUR RÉSAMANIA ? */}
      <section
        id="resamania"
        className="bg-[#F7F7F5] text-[#0A0A0B] py-20 lg:py-28 border-b border-black/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E1431E] mb-3">
                04. Guide Résamania
              </p>
              <h2
                className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#0A0A0B] leading-[1.02]"
                style={{ textWrap: 'balance' }}
              >
                Ton inscription à la Victory en quelques clics
              </h2>
            </div>

            <a
              href={clubInfo.resamaniaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackConversion('click_resamania', {
                  location: 'tutorial_header',
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              <span>Accéder à Résamania</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {resamaniaSteps.map((step) => (
              <div
                key={step.stepNumber}
                className="bg-white border border-black/10 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Visual preview slot: renders uploaded club screenshot if provided in /admin, or structured step visual */}
                  <div className="aspect-[4/3] bg-[#151518] border-b border-black/10 relative overflow-hidden">
                    {step.screenshotUrl ? (
                      <img
                        src={step.screenshotUrl}
                        alt={`Capture Résamania — ${step.title}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full p-5 flex flex-col justify-between bg-gradient-to-br from-[#151518] to-[#0A0A0B] text-white">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <span className="font-mono text-xs text-[#C49A45] tabular-nums">
                            0{step.stepNumber} / 04
                          </span>
                          <span className="text-[11px] text-white/55">
                            member.resamania.com
                          </span>
                        </div>

                        <div className="my-auto space-y-2.5">
                          <div className="h-2.5 w-2/3 bg-white/20 rounded" />
                          <div className="h-2 w-full bg-white/10 rounded" />
                          <div className="h-8 w-full rounded bg-[#E1431E]/25 border border-[#E1431E]/50 flex items-center px-3">
                            <span className="text-[11px] font-semibold text-white">
                              {step.title}
                            </span>
                          </div>
                        </div>

                        <p className="text-[11px] text-white/50 truncate">
                          {step.caption}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <p className="font-mono text-xs font-semibold text-[#E1431E] mb-2 tabular-nums">
                      Étape 0{step.stepNumber}
                    </p>
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0A0A0B] mb-2.5">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#0A0A0B]/75 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <a
              href={clubInfo.resamaniaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackConversion('click_resamania', {
                  location: 'tutorial_footer',
                })
              }
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
            >
              <span>Accéder à Résamania</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* BLOC 6 – PAIEMENT ET RÉASSURANCE */}
      <section className="bg-[#151518] text-white py-20 lg:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C49A45] mb-3">
                05. Paiement & sérénité
              </p>
              <h2
                className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02]"
                style={{ textWrap: 'balance' }}
              >
                Inscris-toi en toute sérénité
              </h2>
            </div>

            <div className="flex items-center gap-2 text-xs text-white/65">
              <CreditCard className="w-4 h-4 text-[#C49A45] shrink-0" />
              <span>Transactions et gestion membre via Résamania</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {REASSURANCE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#0A0A0B] border border-white/10 rounded-xl p-6"
                >
                  <Icon className="w-6 h-6 text-[#C49A45] mb-4" />
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-white/70 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex justify-center sm:justify-start">
            <a
              href="#tarifs"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
            >
              <span>Découvrir nos formules</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
