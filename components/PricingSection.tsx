'use client';

import { useState } from 'react';
import { ArrowRight, Check, Info } from 'lucide-react';
import type { PricingCategory, PricingPlan } from '@/lib/club-types';
import { trackConversion } from '@/lib/analytics';

interface PricingSectionProps {
  plans: PricingPlan[];
  resamaniaUrl: string;
}

type FilterMode = 'all' | PricingCategory;

const CATEGORY_LABELS: Record<PricingCategory, { title: string; subtitle: string }> = {
  carte: {
    title: 'Formules à la carte',
    subtitle:
      'Packs de crédits sans engagement · Cotisation annuelle de 30 € requise pour l’achat de crédits · Packs 50 (600 €), 100, 150 et 200 crédits disponibles sur Résamania.',
  },
  abonnement: {
    title: 'Abonnements mensuels & Jeunes',
    subtitle:
      'Formules régulières adaptées à votre fréquence hebdomadaire, plus la section annuelle Boxin’Kids pour les enfants et ados.',
  },
  coaching: {
    title: 'Coaching personnalisé',
    subtitle:
      'Accompagnement individuel, en duo ou programme complet « My Victory » sur 6 semaines avec suivi alimentaire.',
  },
};

export default function PricingSection({
  plans,
  resamaniaUrl,
}: PricingSectionProps) {
  const [filter, setFilter] = useState<FilterMode>('all');

  const categories: PricingCategory[] =
    filter === 'all' ? ['abonnement', 'carte', 'coaching'] : [filter];

  return (
    <section
      id="tarifs"
      className="bg-[#0A0A0B] text-white py-20 lg:py-28 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C49A45] mb-3">
              02. Nos tarifs et formules
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02]"
              style={{ textWrap: 'balance' }}
            >
              Des formules claires, à la séance ou en abonnement
            </h2>
          </div>

          {/* Interactive category selector */}
          <div
            role="tablist"
            aria-label="Filtrer les catégories de tarifs"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#151518] border border-white/10 rounded-lg self-start lg:self-auto"
          >
            {(
              [
                { id: 'all', label: 'Toutes les formules' },
                { id: 'abonnement', label: 'Abonnements' },
                { id: 'carte', label: 'À la carte' },
                { id: 'coaching', label: 'Coaching personnalisé' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={filter === tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#b38849] text-[#0A0A0B]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-16">
          {categories.map((cat) => {
            const catPlans = plans.filter((p) => p.category === cat);
            const meta = CATEGORY_LABELS[cat];

            return (
              <div key={cat}>
                <div className="border-b border-white/10 pb-4 mb-8 flex flex-col md:flex-row md:items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
                    {meta.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/65 max-w-2xl">
                    {meta.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {catPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className={`rounded-xl p-6 flex flex-col justify-between border transition-colors ${
                        plan.isFeatured
                          ? 'bg-[#1A1A1F] border-[#C49A45]'
                          : 'bg-[#151518] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div>
                            <p className="text-xs text-white/60 mb-1">
                              {plan.commitment} · {plan.sessionsOrCredits}
                            </p>
                            <h4 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
                              {plan.name}
                            </h4>
                          </div>
                          {plan.isFeatured && (
                            <span className="text-xs font-bold uppercase tracking-wider text-[#C49A45] whitespace-nowrap shrink-0">
                              Recommandée
                            </span>
                          )}
                        </div>

                        <div className="mb-5 pb-5 border-b border-white/10">
                          <div className="font-mono text-3xl font-bold text-white tabular-nums">
                            {plan.price}
                          </div>
                          {plan.studentPrice && (
                            <p className="text-xs text-[#C49A45] mt-1 font-medium tabular-nums">
                              {plan.studentPrice}
                            </p>
                          )}
                        </div>

                        <ul className="space-y-2.5 mb-5">
                          {plan.services.map((srv, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2.5 text-sm text-white/80 leading-snug"
                            >
                              <Check className="w-4 h-4 text-[#E1431E] shrink-0 mt-0.5" />
                              <span>{srv}</span>
                            </li>
                          ))}
                        </ul>

                        {plan.conditions && (
                          <div className="flex items-start gap-2 text-xs text-white/55 mb-6 leading-relaxed">
                            <Info className="w-3.5 h-3.5 text-white/45 shrink-0 mt-0.5" />
                            <span>{plan.conditions}</span>
                          </div>
                        )}
                      </div>

                      <a
                        href={plan.bookingUrl || resamaniaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackConversion('click_plan_select', {
                            plan_id: plan.id,
                            plan_name: plan.name,
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
                      >
                        <span>Choisir cette formule</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 pt-10 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/70">
            Les tarifs, packs complémentaires et conditions d’inscription détaillées sont accessibles en direct sur votre espace Résamania.
          </p>
          <a
            href={resamaniaUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackConversion('click_resamania', { location: 'pricing_footer' })
            }
            className="inline-flex items-center justify-center gap-2.5 px-6 py-4 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <span>Voir tous les tarifs et m’inscrire</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
