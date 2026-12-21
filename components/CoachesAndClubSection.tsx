'use client';

import { useState } from 'react';
import { Award, Maximize2, X } from 'lucide-react';
import type { ClubFacilityPhoto, ClubInfo, Coach } from '@/lib/club-types';

interface CoachesAndClubSectionProps {
  coaches: Coach[];
  clubInfo: ClubInfo;
  facilityPhotos: ClubFacilityPhoto[];
}

export default function CoachesAndClubSection({
  coaches,
  clubInfo,
  facilityPhotos,
}: CoachesAndClubSectionProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<ClubFacilityPhoto | null>(
    null
  );

  return (
    <>
      {/* BLOC 9 – NOS COACHS */}
      <section
        id="coachs"
        className="bg-[#F7F7F5] text-[#0A0A0B] py-20 lg:py-28 border-b border-black/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E1431E] mb-3">
                08. L’équipe pédagogique
              </p>
              <h2
                className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#0A0A0B] leading-[1.02]"
                style={{ textWrap: 'balance' }}
              >
                Des coachs titrés, passionnés et proches de leurs élèves
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#0A0A0B]/70 max-w-md leading-relaxed">
              Chaque entraîneur allie exigence technique, pédagogie adaptée à votre niveau et esprit d’équipe sur le ring comme en préparation physique.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {coaches.map((coach) => (
              <article
                key={coach.id}
                className="bg-white border border-black/10 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/5] bg-[#151518] relative overflow-hidden">
                  <img
                    src={coach.photo}
                    alt={`${coach.name}, ${coach.role} chez Victory Academy Serris`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <h3 className="font-display text-3xl font-bold uppercase tracking-tight leading-none mb-1">
                      {coach.name}
                    </h3>
                    <p className="text-xs font-medium text-[#C49A45]">
                      {coach.role}
                    </p>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#0A0A0B]/55 mb-3">
                      {coach.specialties.join(' · ')}
                    </p>

                    <ul className="space-y-1.5 mb-4">
                      {coach.credentials.map((cred, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs font-semibold text-[#0A0A0B]"
                        >
                          <Award className="w-3.5 h-3.5 text-[#E1431E] shrink-0 mt-0.5" />
                          <span>{cred}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="text-sm text-[#0A0A0B]/75 leading-relaxed">
                      {coach.bio}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BLOC 10 – LE CLUB ET SES INSTALLATIONS */}
      <section
        id="club"
        className="bg-[#151518] text-white py-20 lg:py-28 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C49A45] mb-3">
                09. Le club & nos infrastructures
              </p>
              <h2
                className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] mb-6"
                style={{ textWrap: 'balance' }}
              >
                {clubInfo.surfaceArea} dédiés à votre progression à Serris
              </h2>
              <p className="text-base text-white/80 leading-relaxed">
                Oubliez les plateaux impersonnels : Victory Academy réunit un ring officiel, une zone complète de sacs de frappe lourds, une piste fonctionnelle pour le Cross Training et le Victohyrox, ainsi que des espaces propres et conviviaux au cœur de Val d’Europe.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="bg-[#0A0A0B] border border-white/10 rounded-xl p-5">
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#C49A45] tabular-nums mb-1">
                  {clubInfo.surfaceArea}
                </p>
                <p className="text-xs text-white/75">
                  Espace sportif dédié à la boxe et à la préparation physique
                </p>
              </div>
              <div className="bg-[#0A0A0B] border border-white/10 rounded-xl p-5">
                <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums mb-1">
                  16 max.
                </p>
                <p className="text-xs text-white/75">
                  Participants par séance collective pour un suivi personnalisé
                </p>
              </div>
              <div className="bg-[#0A0A0B] border border-white/10 rounded-xl p-5">
                <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums mb-1">
                  7j / 7
                </p>
                <p className="text-xs text-white/75">
                  Ouvert du lundi au samedi jusqu’à 21h et le dimanche jusqu’à 17h
                </p>
              </div>
              <div className="bg-[#0A0A0B] border border-white/10 rounded-xl p-5">
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#E1431E] tabular-nums mb-1">
                  Parking
                </p>
                <p className="text-xs text-white/75">
                  Stationnement gratuit sur place · RER A Val d’Europe
                </p>
              </div>
            </div>
          </div>

          {/* Photo Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {facilityPhotos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedPhoto(photo)}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0B] text-left aspect-[16/10] focus-visible:outline-2 focus-visible:outline-[#E1431E]"
              >
                <img
                  src={photo.url}
                  alt={photo.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_35%] transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-medium text-white">
                    {photo.label}
                  </span>
                  <Maximize2 className="w-4 h-4 text-white/75 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Facility Lightbox Modal */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.label}
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-[#151518] border border-white/15 rounded-xl overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Fermer l’aperçu"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/70 text-white hover:bg-[#E1431E] flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[16/9] bg-black">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <p className="text-sm font-medium text-white">
                {selectedPhoto.label}
              </p>
              <p className="text-xs text-white/60">Victory Academy Serris</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
