'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Star } from 'lucide-react';
import type { ClubInfo, ReviewItem } from '@/lib/club-types';

interface ReviewsAndProfilesSectionProps {
  clubInfo: ClubInfo;
  reviews: ReviewItem[];
}

const ATHLETE_PROFILES = [
  {
    id: 'debutant',
    title: 'Le débutant',
    description:
      'Tu souhaites découvrir la boxe et apprendre les bases dans un cadre bienveillant et sans appréhension.',
    image: '/assets/aistudio/De_butant_be082631.jpeg',
    href: '/disciplines/boxe-sans-contact',
    cta: 'Découvrir la boxe sans contact',
  },
  {
    id: 'reprise',
    title: 'Le sportif en reprise',
    description:
      'Tu souhaites retrouver la forme, renforcer ton cardio et reprendre une activité physique encadrée.',
    image: '/assets/aistudio/Sportif_en_reprise_0824e71f.jpeg',
    href: '/disciplines/cross-training',
    cta: 'Découvrir le Cross Training',
  },
  {
    id: 'passionne',
    title: 'Le passionné de boxe',
    description:
      'Tu souhaites perfectionner ta technique, tes appuis et ta gestuelle en anglaise ou pieds-poings.',
    image: '/assets/aistudio/Passionne__de_boxe_65a63612.jpeg',
    href: '/disciplines/boxe-anglaise',
    cta: 'Découvrir la boxe anglaise',
  },
  {
    id: 'competiteur',
    title: 'Le compétiteur',
    description:
      'Tu souhaites améliorer tes performances athlétiques, ton mental et te préparer aux exigences de la compétition.',
    image: '/assets/aistudio/Compe_titeur_6a388f8e.jpeg',
    href: '/disciplines/hyrox',
    cta: 'Découvrir HYROX & Kickboxing',
  },
  {
    id: 'sportive',
    title: 'La sportive',
    description:
      'Tu souhaites développer ta condition physique, apprendre à te défendre et gagner en confiance au quotidien.',
    image: '/assets/aistudio/Sportive_99991450.jpeg',
    href: '/disciplines/lady-strike',
    cta: 'Découvrir Lady Strike',
  },
  {
    id: 'jeune',
    title: 'Le jeune sportif',
    description:
      'Tu souhaites découvrir la boxe et développer coordination, discipline, concentration et confiance en soi.',
    image: '/assets/aistudio/Jeune_spportif_9296e037.jpeg',
    href: '/disciplines/boxin-kids',
    cta: "Découvrir Boxin'Kids",
  },
];

export default function ReviewsAndProfilesSection({
  clubInfo,
  reviews,
}: ReviewsAndProfilesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeReviews = reviews.length > 0 ? reviews : [];

  const prevSlide = () => {
    if (safeReviews.length === 0) return;
    setActiveIndex((prev) => (prev === 0 ? safeReviews.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    if (safeReviews.length === 0) return;
    setActiveIndex((prev) => (prev === safeReviews.length - 1 ? 0 : prev + 1));
  };

  return (
    <>
      {/* BLOC 7 – LES AVIS DE NOS ADHÉRENTS */}
      <section className="bg-white text-[#0A0A0B] py-20 lg:py-28 border-b border-black/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E1431E] mb-3">
                06. Expérience adhérents
              </p>
              <h2
                className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#0A0A0B] leading-[1.02]"
                style={{ textWrap: 'balance' }}
              >
                Ils ont rejoint la Victory. Voici leur expérience.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0A0A0B]">
                <div className="flex items-center gap-0.5 text-[#C49A45]" aria-label="Note 5 sur 5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="font-mono tabular-nums">{clubInfo.googleRating}</span>
                <span className="text-[#0A0A0B]/60 font-normal">
                  ({clubInfo.googleReviewsCount})
                </span>
              </div>

              <a
                href={clubInfo.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider border border-black/20 hover:border-black text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
              >
                <span>Voir les avis Google</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {safeReviews.length > 0 && (
            <div>
              {/* Desktop 3-up / Mobile single carousel */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {safeReviews.map((review, index) => {
                  const isActiveMobile = index === activeIndex;
                  return (
                    <article
                      key={review.id}
                      className={`${
                        isActiveMobile ? 'block' : 'hidden md:block'
                      } bg-[#F7F7F5] border border-black/10 rounded-xl p-6 flex flex-col justify-between`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <div className="flex items-center gap-0.5 text-[#C49A45]">
                            {Array.from({ length: review.rating }).map((_, idx) => (
                              <Star key={idx} className="w-4 h-4 fill-current" />
                            ))}
                          </div>
                          <span className="text-xs text-[#0A0A0B]/55">
                            {review.source}
                          </span>
                        </div>

                        <p className="text-sm sm:text-base text-[#0A0A0B]/85 leading-relaxed mb-6">
                          « {review.comment} »
                        </p>
                      </div>

                      <div className="pt-4 border-t border-black/10 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0A0A0B]">
                          {review.author}
                        </span>
                        <span className="text-[#0A0A0B]/55">
                          {review.dateLabel}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>

              {safeReviews.length > 1 && (
                <div className="mt-6 flex md:hidden items-center justify-between">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Avis précédent"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-black/15 text-[#0A0A0B]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-xs text-[#0A0A0B]/60 tabular-nums">
                    {activeIndex + 1} / {safeReviews.length}
                  </span>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Avis suivant"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-black/15 text-[#0A0A0B]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* BLOC 8 – LES PROFILS DE NOS SPORTIFS */}
      <section className="bg-[#0A0A0B] text-white py-20 lg:py-28 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C49A45] mb-3">
              07. Votre parcours
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02]"
              style={{ textWrap: 'balance' }}
            >
              Quel est ton objectif ?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ATHLETE_PROFILES.map((profile) => (
              <div
                key={profile.id}
                className="group bg-[#151518] border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-square overflow-hidden relative bg-[#0A0A0B]">
                    <img
                      src={profile.image}
                      alt={profile.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[center_45%] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#151518] via-black/25 to-transparent"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white mb-2">
                      {profile.title}
                    </h3>
                    <p className="text-sm text-white/75 leading-relaxed">
                      {profile.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <Link
                    href={profile.href}
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C49A45] hover:text-[#E1431E] transition-colors"
                  >
                    <span>{profile.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
