'use client';

import { useState } from 'react';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import type { ClubInfo } from '@/lib/club-types';
import { trackConversion } from '@/lib/analytics';

interface PlanningSectionProps {
  clubInfo: ClubInfo;
}

type DisciplineFilter =
  | 'all'
  | 'boxe'
  | 'sac'
  | 'condition'
  | 'kick'
  | 'special';

interface CoachTag {
  name: string;
  photo: string;
}

interface PlanningSlot {
  id: string;
  time: string;
  title: string;
  secondaryTitle?: string;
  period: 'Matin' | 'Midi' | 'Après-midi' | 'Soir';
  category: Exclude<DisciplineFilter, 'all'>;
  coaches: CoachTag[];
}

interface PlanningDay {
  id: string;
  short: string;
  label: string;
  slots: PlanningSlot[];
}

const COACHES: Record<string, CoachTag> = {
  flavien: { name: 'Flavien', photo: '/assets/aistudio/Flavien_0d329007.jpg' },
  greg: { name: 'Greg', photo: '/assets/aistudio/Greg_5904f9a8.jpg' },
  ousmane: { name: 'Ousmane', photo: '/assets/aistudio/Ousmane_6e5eec49.jpg' },
  alex: { name: 'Alex', photo: '/assets/aistudio/Alex_a244ed4c.jpg' },
  lucas: { name: 'Lucas', photo: '/assets/aistudio/Lucas_2be4f839.jpg' },
};

const WEEKLY_SCHEDULE: PlanningDay[] = [
  {
    id: 'lundi',
    short: 'Lun',
    label: 'Lundi',
    slots: [
      {
        id: 'lun-1230',
        time: '12H30',
        title: 'PUNCHIN’ BAG',
        period: 'Midi',
        category: 'sac',
        coaches: [COACHES.flavien],
      },
      {
        id: 'lun-1730',
        time: '17H30',
        title: 'CROSS TRAINING',
        period: 'Soir',
        category: 'condition',
        coaches: [COACHES.lucas, COACHES.flavien],
      },
      {
        id: 'lun-1830',
        time: '18H30',
        title: 'PUNCHIN’ BAG',
        period: 'Soir',
        category: 'sac',
        coaches: [COACHES.lucas, COACHES.flavien],
      },
      {
        id: 'lun-1930',
        time: '19H30',
        title: 'BOXE ANGLAISE',
        period: 'Soir',
        category: 'boxe',
        coaches: [COACHES.lucas, COACHES.flavien],
      },
    ],
  },
  {
    id: 'mardi',
    short: 'Mar',
    label: 'Mardi',
    slots: [
      {
        id: 'mar-0900',
        time: '9H00',
        title: 'MIX BAG & TRAINING',
        period: 'Matin',
        category: 'sac',
        coaches: [COACHES.flavien],
      },
      {
        id: 'mar-1200',
        time: '12H00',
        title: 'BOXE ANGLAISE',
        period: 'Midi',
        category: 'boxe',
        coaches: [COACHES.flavien],
      },
      {
        id: 'mar-1800',
        time: '18H00',
        title: 'PUNCHIN’ BAG',
        period: 'Soir',
        category: 'sac',
        coaches: [COACHES.greg],
      },
      {
        id: 'mar-1900',
        time: '19H00',
        title: 'CROSS TRAINING',
        period: 'Soir',
        category: 'condition',
        coaches: [COACHES.greg],
      },
      {
        id: 'mar-2000',
        time: '20H00',
        title: 'KICK BOXING',
        period: 'Soir',
        category: 'kick',
        coaches: [COACHES.greg],
      },
    ],
  },
  {
    id: 'mercredi',
    short: 'Mer',
    label: 'Mercredi',
    slots: [
      {
        id: 'mer-1200',
        time: '12H00',
        title: 'PUNCHIN’ BAG',
        period: 'Midi',
        category: 'sac',
        coaches: [COACHES.greg],
      },
      {
        id: 'mer-1830',
        time: '18H30',
        title: 'BOXIN’ TRAINING',
        period: 'Soir',
        category: 'sac',
        coaches: [COACHES.ousmane],
      },
      {
        id: 'mer-1930',
        time: '19H30',
        title: 'BOXE ANGLAISE',
        period: 'Soir',
        category: 'boxe',
        coaches: [COACHES.ousmane],
      },
    ],
  },
  {
    id: 'jeudi',
    short: 'Jeu',
    label: 'Jeudi',
    slots: [
      {
        id: 'jeu-1230',
        time: '12H30',
        title: 'HYROX CLASS',
        period: 'Midi',
        category: 'condition',
        coaches: [COACHES.flavien],
      },
      {
        id: 'jeu-1830',
        time: '18H30',
        title: 'PUNCHIN’ BAG',
        period: 'Soir',
        category: 'sac',
        coaches: [COACHES.flavien, COACHES.alex],
      },
      {
        id: 'jeu-1930',
        time: '19H30',
        title: 'CROSS TRAINING',
        secondaryTitle: 'KICK BOXING',
        period: 'Soir',
        category: 'kick',
        coaches: [COACHES.flavien, COACHES.alex],
      },
    ],
  },
  {
    id: 'vendredi',
    short: 'Ven',
    label: 'Vendredi',
    slots: [
      {
        id: 'ven-1230',
        time: '12H30',
        title: 'PUNCHIN’ BAG',
        period: 'Midi',
        category: 'sac',
        coaches: [COACHES.flavien],
      },
      {
        id: 'ven-1800',
        time: '18H00',
        title: 'HYROX CLASS',
        period: 'Soir',
        category: 'condition',
        coaches: [COACHES.lucas],
      },
      {
        id: 'ven-1900',
        time: '19H00',
        title: 'PUNCHIN’ BAG',
        period: 'Soir',
        category: 'sac',
        coaches: [COACHES.lucas],
      },
    ],
  },
  {
    id: 'samedi',
    short: 'Sam',
    label: 'Samedi',
    slots: [
      {
        id: 'sam-1000',
        time: '10H00',
        title: 'PUNCHIN’ BAG',
        period: 'Matin',
        category: 'sac',
        coaches: [COACHES.greg],
      },
      {
        id: 'sam-1100',
        time: '11H00',
        title: 'BOXE ANGLAISE',
        period: 'Matin',
        category: 'boxe',
        coaches: [COACHES.greg],
      },
      {
        id: 'sam-1200',
        time: '12H00',
        title: 'CROSS TRAINING',
        period: 'Midi',
        category: 'condition',
        coaches: [COACHES.greg],
      },
    ],
  },
  {
    id: 'dimanche',
    short: 'Dim',
    label: 'Dimanche',
    slots: [
      {
        id: 'dim-1000',
        time: '10H00',
        title: 'BOXIN’ TRAINING',
        period: 'Matin',
        category: 'sac',
        coaches: [COACHES.ousmane],
      },
      {
        id: 'dim-1100',
        time: '11H00',
        title: 'PUNCHIN’ BAG',
        period: 'Matin',
        category: 'sac',
        coaches: [COACHES.ousmane],
      },
      {
        id: 'dim-1200',
        time: '12H00',
        title: 'TECHNICAL SPARRING',
        period: 'Midi',
        category: 'boxe',
        coaches: [COACHES.ousmane],
      },
      {
        id: 'dim-1400',
        time: '14H00',
        title: 'LADY STRIKE',
        period: 'Après-midi',
        category: 'special',
        coaches: [COACHES.lucas],
      },
      {
        id: 'dim-1500',
        time: '15H00',
        title: 'PILATES',
        period: 'Après-midi',
        category: 'special',
        coaches: [COACHES.lucas],
      },
      {
        id: 'dim-1600',
        time: '16H00',
        title: 'HIT TRAINING',
        period: 'Après-midi',
        category: 'condition',
        coaches: [COACHES.lucas],
      },
    ],
  },
];

const FILTERS: { id: DisciplineFilter; label: string }[] = [
  { id: 'all', label: 'Tous les cours' },
  { id: 'boxe', label: 'Boxe anglaise & Sparring' },
  { id: 'sac', label: "Punchin' Bag & Training" },
  { id: 'kick', label: 'Kick Boxing' },
  { id: 'condition', label: 'Cross Training & HYROX' },
  { id: 'special', label: 'Lady Strike & Pilates' },
];

export default function PlanningSection({ clubInfo }: PlanningSectionProps) {
  const [filter, setFilter] = useState<DisciplineFilter>('all');
  const [mobileDay, setMobileDay] = useState<string>('lundi');

  const matchesFilter = (slot: PlanningSlot) => {
    if (filter === 'all') return true;
    if (filter === 'condition' && slot.secondaryTitle === 'KICK BOXING') {
      return true;
    }
    return slot.category === filter;
  };

  return (
    <section
      id="planning"
      className="bg-[#151518] text-white py-20 lg:py-28 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b38849] mb-3">
              Planning hebdomadaire
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white leading-[1.02]"
              style={{ textWrap: 'balance' }}
            >
              Planning cours collectifs
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={clubInfo.resamaniaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackConversion('click_resamania', {
                  location: 'planning_header',
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Réserver sur Résamania</span>
            </a>
          </div>
        </div>

        {/* Discipline Filters */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#0A0A0B] border border-white/10 rounded-lg mb-8">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === f.id
                  ? 'bg-[#b38849] text-[#0A0A0B]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Mobile Day Tabs */}
        <div className="grid grid-cols-7 gap-1 mb-6 lg:hidden">
          {WEEKLY_SCHEDULE.map((day) => {
            const active = mobileDay === day.id;
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => setMobileDay(day.id)}
                className={`py-2.5 text-xs font-bold uppercase rounded-md border transition-colors ${
                  active
                    ? 'bg-[#b38849] border-[#b38849] text-[#0A0A0B]'
                    : 'bg-[#0A0A0B] border-white/10 text-white/75'
                }`}
              >
                {day.short}
              </button>
            );
          })}
        </div>

        {/* Weekly 7-Day Grid (all 7 days visible on lg+, active day on mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
          {WEEKLY_SCHEDULE.map((day) => {
            const filteredSlots = day.slots.filter(matchesFilter);
            const isMobileActive = mobileDay === day.id;

            return (
              <div
                key={day.id}
                className={`${
                  isMobileActive ? 'flex' : 'hidden lg:flex'
                } flex-col bg-[#0A0A0B] border border-white/10 rounded-xl overflow-hidden`}
              >
                <div className="px-4 py-3 border-b border-white/10 bg-[#1A1A1F] flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold uppercase tracking-wider text-[#b38849]">
                    {day.label}
                  </h3>
                  <span className="font-mono text-[11px] text-white/50 tabular-nums">
                    {filteredSlots.length} cours
                  </span>
                </div>

                <div className="p-3 space-y-3 flex-1">
                  {filteredSlots.length === 0 ? (
                    <p className="text-xs text-white/45 py-6 text-center">
                      Aucun cours pour ce filtre
                    </p>
                  ) : (
                    filteredSlots.map((slot) => (
                      <a
                        key={slot.id}
                        href={clubInfo.resamaniaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackConversion('click_trial_booking', {
                            location: `planning_${slot.id}`,
                          })
                        }
                        className="group block bg-[#151518] hover:bg-[#1E1E24] border border-white/10 hover:border-[#b38849]/70 rounded-lg p-3 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#b38849] tabular-nums">
                            <Clock className="w-3 h-3" />
                            {slot.time}
                          </span>
                          <span className="text-[10px] font-medium text-white/45">
                            {slot.period}
                          </span>
                        </div>

                        {slot.secondaryTitle ? (
                          <div className="space-y-1 mb-2.5">
                            <p className="font-display text-base font-bold uppercase leading-tight text-white group-hover:text-[#b38849] transition-colors">
                              {slot.title}
                            </p>
                            <p className="text-[10px] uppercase tracking-wider text-white/50">
                              ou en simultané
                            </p>
                            <p className="font-display text-base font-bold uppercase leading-tight text-white group-hover:text-[#b38849] transition-colors">
                              {slot.secondaryTitle}
                            </p>
                          </div>
                        ) : (
                          <p className="font-display text-base font-bold uppercase leading-tight text-white group-hover:text-[#b38849] transition-colors mb-2.5">
                            {slot.title}
                          </p>
                        )}

                        <div className="pt-2 border-t border-white/10 flex items-center gap-2">
                          <div className="flex -space-x-1.5 shrink-0">
                            {slot.coaches.map((c) => (
                              <img
                                key={c.name}
                                src={c.photo}
                                alt={c.name}
                                width={22}
                                height={22}
                                referrerPolicy="no-referrer"
                                className="w-5 h-5 rounded-full object-cover object-top ring-1 ring-[#0A0A0B]"
                              />
                            ))}
                          </div>
                          <span className="text-[11px] text-white/65 truncate">
                            {slot.coaches.map((c) => c.name).join(' & ')}
                          </span>
                        </div>
                      </a>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer note matching original schedule */}
        <div className="mt-8 bg-[#0A0A0B] border border-white/10 rounded-xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-display text-xl font-bold uppercase tracking-wide text-white">
              Coaching individuels également disponibles
            </p>
            <p className="text-xs sm:text-sm text-[#b38849] font-mono mt-0.5">
              www.resa.victoryacademy.fr · Annulation sans frais jusqu’à 24h avant le cours
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#tarifs"
              className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border border-white/20 hover:border-white text-white rounded-md transition-colors whitespace-nowrap"
            >
              Voir les formules
            </a>
            <a
              href={clubInfo.resamaniaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackConversion('click_resamania', {
                  location: 'planning_footer',
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
            >
              <span>Réserver mon créneau</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
