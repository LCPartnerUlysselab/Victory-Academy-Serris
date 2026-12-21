'use client';

import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import type { ClubInfo } from '@/lib/club-types';
import { trackConversion } from '@/lib/analytics';

interface HeroSectionProps {
  clubInfo: ClubInfo;
}

export default function HeroSection({ clubInfo }: HeroSectionProps) {
  return (
    <section className="relative bg-[#0A0A0B] text-white overflow-hidden">
      {/* Full-bleed atmospheric background photograph */}
      <div className="relative min-h-[620px] lg:min-h-[700px] flex items-center">
        <div className="absolute inset-0">
          <img
            src={clubInfo.heroImage}
            alt="Boxeurs à l'entraînement sur le ring et aux sacs de frappe à Victory Academy Serris"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A0A0B] via-[#0A0A0B]/82 to-[#0A0A0B]/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-[#0A0A0B]/50"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-4 mb-6">
              <img
                src="/assets/aistudio/VICTORYACADEMYLOGO-150_85a4f5eb.png"
                alt="Emblème Victory Academy"
                width={56}
                height={56}
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain"
              />
              <p className="text-sm font-medium text-[#C49A45] tracking-wide">
                7 Boulevard Robert Thiboust, Serris · Val d’Europe
              </p>
            </div>

            <h1
              className="font-display font-extrabold tracking-tight text-white uppercase leading-[0.98] mb-6 whitespace-pre-line"
              style={{
                fontSize: 'clamp(2.5rem, 5.2vw, 4.5rem)',
                textWrap: 'balance',
              }}
            >
              {clubInfo.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl mb-8 whitespace-pre-line">
              {clubInfo.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <a
                href={clubInfo.resamaniaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversion('click_trial_booking', { location: 'hero' })
                }
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm font-bold uppercase tracking-wider bg-[#0A0A0B] hover:bg-[#151518] border border-[#b38849] text-white rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Réserver ma séance d’essai gratuite</span>
                <ArrowRight className="w-4 h-4 shrink-0 text-[#b38849]" />
              </a>

              <a
                href={clubInfo.resamaniaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversion('click_resamania', { location: 'hero' })
                }
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>S’inscrire en ligne sur Résamania</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Full-width Reassurance Strip */}
      <div className="relative z-10 border-t border-white/10 bg-[#151518]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
          <div className="flex items-center gap-3">
            <Check className="w-4 h-4 text-[#C49A45] shrink-0" />
            <span className="text-sm font-medium text-white/90">
              Coaching encadré par des professionnels.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Check className="w-4 h-4 text-[#C49A45] shrink-0" />
            <span className="text-sm font-medium text-white/90">
              Petits groupes et accompagnement personnalisé.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Check className="w-4 h-4 text-[#C49A45] shrink-0" />
            <span className="text-sm font-medium text-white/90">
              Débutants et sportifs confirmés bienvenus.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
