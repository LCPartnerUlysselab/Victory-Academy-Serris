'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowUpRight, Calendar } from 'lucide-react';
import type { Discipline } from '@/lib/club-types';
import { trackConversion } from '@/lib/analytics';

interface DisciplinesSectionProps {
  disciplines: Discipline[];
}

export default function DisciplinesSection({
  disciplines,
}: DisciplinesSectionProps) {
  return (
    <section
      id="disciplines"
      className="bg-[#F7F7F5] text-[#0A0A0B] py-20 lg:py-28 border-b border-black/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E1431E] mb-3">
              01. Nos disciplines
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#0A0A0B] leading-[1.02]"
              style={{ textWrap: 'balance' }}
            >
              Onze disciplines pour boxer, vous renforcer et progresser
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#0A0A0B]/70 max-w-md leading-relaxed">
            Que vous cherchiez le noble art, le cardio sans contact ou la préparation athlétique, chaque séance est limitée à 16 participants pour un vrai suivi technique.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {disciplines.map((item, idx) => {
            const isHeroFeature =
              idx === 0 ||
              (disciplines.length % 3 === 1 && idx === disciplines.length - 1);
            return (
              <motion.article
                key={item.slug}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
                className={`group bg-white border border-black/10 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
                  isHeroFeature ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div>
                  <div
                    className={`relative overflow-hidden bg-[#151518] ${
                      isHeroFeature ? 'aspect-[16/9] lg:aspect-[21/10]' : 'aspect-[4/3]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[center_20%] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                    />
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#0A0A0B]/60 mb-2">
                      <span>{item.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.maxCapacity}</span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#0A0A0B] mb-2">
                      {item.name}
                    </h3>

                    <p className="text-sm text-[#0A0A0B]/75 leading-relaxed">
                      {item.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/disciplines/${item.slug}`}
                    onClick={() =>
                      trackConversion('click_discipline_discover', {
                        discipline: item.slug,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border border-black/20 hover:border-black text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Découvrir</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <a
                    href={item.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackConversion('click_trial_booking', {
                        location: `discipline_${item.slug}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Réserver une séance</span>
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
