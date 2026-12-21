'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  Trophy,
  Users,
} from 'lucide-react';
import type { ClubInfo } from '@/lib/club-types';
import { trackConversion } from '@/lib/analytics';

interface BoxinKidsSectionProps {
  clubInfo: ClubInfo;
}

interface YouthGroup {
  id: string;
  ageLabel: string;
  title: string;
  schedule: string;
  capacity?: string;
  headline: string;
  intro: string;
  bullets: string[];
  closing: string;
  highlightTitle: string;
  highlightText: string;
}

const YOUTH_GROUPS: YouthGroup[] = [
  {
    id: 'kids-6-10',
    ageLabel: '6–10 ans',
    title: 'BOXIN’KIDS',
    schedule: 'Mercredi & samedi de 13h à 14h',
    headline: 'Apprendre en s’amusant, grandir avec respect',
    intro:
      'Chez Victory Academy, les plus jeunes découvrent la boxe pieds-poings dans un cadre ludique, bienveillant et structurant. À travers des jeux, des exercices adaptés et des mises en situation, ils développent :',
    bullets: [
      'L’amour du sport et du mouvement',
      'Le respect des règles et des autres',
      'La confiance en soi et la concentration',
    ],
    closing:
      'Chaque séance est pensée pour éveiller leur curiosité, renforcer leur motricité et leur transmettre les valeurs fondamentales de nos disciplines dans une ambiance joyeuse et sécurisée.',
    highlightTitle: 'Une école du mouvement, une école de la vie',
    highlightText:
      'Chez Victory Academy, chaque enfant, chaque ado est accueilli avec enthousiasme et attention. Notre objectif : transmettre plus qu’un sport, une passion et des valeurs durables.',
  },
  {
    id: 'ados-11-16',
    ageLabel: '11–16 ans',
    title: 'GROUPE ADOS',
    schedule: 'Mercredi & samedi de 14h à 15h · Groupe confirmé de 15h à 16h',
    headline: 'Technique, dépassement et respect',
    intro:
      'Pour les adolescents, Boxin’Kids devient plus technique, tout en gardant l’esprit d’entraide et de progression. Nos coachs accompagnent chaque jeune selon son rythme, avec une attention particulière à :',
    bullets: [
      'La maîtrise du geste et du déplacement',
      'Le respect physique et mental de soi et des autres',
      'La construction de la confiance et de la rigueur',
    ],
    closing:
      'Que tu sois débutant ou que tu rêves de compétition, tu trouveras ici un cadre motivant, exigeant et bienveillant pour grandir à travers le sport.',
    highlightTitle: 'Une école du mouvement, une école de la vie',
    highlightText:
      'Chez Victory Academy, chaque enfant, chaque ado est accueilli avec enthousiasme et attention. Notre objectif : transmettre plus qu’un sport, une passion et des valeurs durables.',
  },
  {
    id: 'kickboxing-14-18',
    ageLabel: '14–18 ans',
    title: 'KICK-BOXING',
    schedule: 'Lundi et jeudi de 18h30 à 19h30',
    capacity: '12 places uniquement',
    headline: 'Technique, explosivité et mental',
    intro:
      'Pour les ados qui veulent aller plus loin, le kick boxing combine la technique des pieds et des poings dans une discipline complète et exigeante. En petit groupe, chaque séance est l’occasion de progresser à son propre rythme avec une attention portée sur :',
    bullets: [
      'La technique de frappe et le travail de jambes',
      'Le renforcement physique et la condition athlétique',
      'La gestion de l’effort et le dépassement de soi',
    ],
    closing:
      'Que tu sois débutant ou que tu cherches à te challenger, tu trouveras ici un cadre sérieux et bienveillant pour développer ta coordination et ta confiance.',
    highlightTitle: 'Un groupe restreint, une progression garantie.',
    highlightText:
      'Chez Victory Academy, le petit groupe c’est un choix pas une contrainte. Moins d’élèves, c’est plus de corrections, plus d’échanges, plus de résultats.',
  },
  {
    id: 'anglaise-14-18',
    ageLabel: '14–18 ans',
    title: 'BOXE ANGLAISE',
    schedule: 'Mardi de 18h30 à 19h30 et vendredi de 20h à 21h',
    capacity: '12 places uniquement',
    headline: 'Technique, réactivité et mental',
    intro:
      'Pour les ados qui souhaitent découvrir la boxe dans sa forme la plus technique, la boxe anglaise développe la coordination, la rapidité et la lecture du combat. En petit groupe de 20 élèves maximum, chaque jeune bénéficie d’un suivi personnalisé avec une attention portée sur :',
    bullets: [
      'La technique des poings et le jeu de jambes',
      'La lecture du combat et les réflexes',
      'La concentration et la gestion de l’effort',
    ],
    closing:
      'Que tu sois débutant ou que tu cherches à te dépasser, tu trouveras ici un cadre sérieux et bienveillant pour progresser à ton rythme et gagner en assurance.',
    highlightTitle: 'Un groupe restreint, une progression garantie.',
    highlightText:
      'La boxe anglaise, c’est bien plus qu’un sport de combat. C’est une discipline qui forge le caractère, apprend la patience et développe une intelligence rare : celle de savoir lire une situation et s’adapter en une fraction de seconde. Chaque séance, tu repars avec quelque chose : une meilleure garde, un déplacement plus fluide, une tête plus claire.',
  },
];

const KIDS_PRICING_ROWS = [
  {
    formula: '1 discipline',
    badge: null,
    included: 'Boxe française ou Boxe anglaise* ou Kick boxing*',
    note: 'Au choix',
    price: '380 €',
  },
  {
    formula: '2 disciplines',
    badge: null,
    included: 'N’importe quelle combinaison*',
    note: 'Économisez 210 € vs 2 inscriptions séparées',
    price: '550 €',
  },
  {
    formula: '3 disciplines',
    badge: 'Meilleure offre',
    included: 'Boxe française + Boxe anglaise + Kick boxing*',
    note: 'Économisez 440 € vs 3 inscriptions séparées',
    price: '700 €',
  },
];

const CHAMPIONS_SLIDES = [
  {
    id: 'cf-kick',
    title: 'Champions de France Kick-Boxing',
    subtitle: '4 champions et 1 vice-champion de France · 5 champions d’Île-de-France',
    image: '/assets/aistudio/Jeunes_chamions_325cf91e.jpeg',
    imageAlt: 'Jeunes champions Victory Academy avec leur coach et leur diplôme sur le ring',
    category: 'Kick-Boxing',
  },
  {
    id: 'bf-champions',
    title: 'Nos champions de Boxe Française',
    subtitle:
      '1 championne et 10 vice-champions de France · 25 d’Île-de-France · 27 de Seine-et-Marne',
    image: '/images/club/discipline_boxin_kids_1797586783983.jpg',
    imageAlt: 'Jeunes boxeurs de Boxe Française à Victory Academy',
    category: 'Boxe Française',
  },
  {
    id: 'coupe-kick',
    title: 'Coupe de France Kick-Boxing',
    subtitle: '2 vainqueurs de la Coupe de France · Podiums nationaux',
    image: '/images/club/club_facility_group_1797586782334.jpg',
    imageAlt: 'Ring et zone d’entraînement des champions Victory Academy',
    category: 'Coupe de France',
  },
];

export default function BoxinKidsSection({ clubInfo }: BoxinKidsSectionProps) {
  const [championIndex, setChampionIndex] = useState(0);

  const prevChampion = () => {
    setChampionIndex((prev) =>
      prev === 0 ? CHAMPIONS_SLIDES.length - 1 : prev - 1
    );
  };

  const nextChampion = () => {
    setChampionIndex((prev) =>
      prev === CHAMPIONS_SLIDES.length - 1 ? 0 : prev + 1
    );
  };
  return (
    <section
      id="boxin-kids"
      className="bg-white text-[#0A0A0B] py-20 lg:py-28 border-b border-black/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Split with Youth Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch mb-14">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E1431E] mb-3">
              Section Jeunes & Ados · 6 à 18 ans
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#0A0A0B] leading-[0.98] mb-5"
              style={{ textWrap: 'balance' }}
            >
              BOXIN’KIDS — Une école du mouvement, une école de la vie
            </h2>
            <p className="text-base text-[#0A0A0B]/75 leading-relaxed mb-6">
              Chez Victory Academy, chaque enfant et chaque adolescent est accueilli avec enthousiasme et attention. De l’éveil ludique dès 6 ans au perfectionnement technique jusqu’à 18 ans, nos petits groupes garantissent sécurité, rigueur et progression.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold text-[#0A0A0B]">
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#E1431E]" />
                Pré-inscriptions ouvertes
              </span>
              <span aria-hidden="true" className="text-black/30">
                ·
              </span>
              <span>Fratrie : -50 € sur le 2ème enfant</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] lg:h-full rounded-xl overflow-hidden border border-black/10 bg-[#151518] relative">
              <img
                src="/assets/aistudio/Boxin_Kids_54dee0d3.jpeg"
                alt="Cours Boxin'Kids avec les coachs et enfants souriants à Victory Academy Serris"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[center_25%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
              />
              <p className="absolute bottom-4 left-5 right-5 text-xs sm:text-sm font-medium text-white">
                4 parcours adaptés par âge · Boxe française, Kick-boxing & Boxe anglaise
              </p>
            </div>
          </div>
        </div>

        {/* 4 Youth & Teen Programs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-14">
          {YOUTH_GROUPS.map((group) => (
            <article
              key={group.id}
              className="bg-[#F7F7F5] border border-black/10 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#E1431E] mb-2">
                  <span>{group.ageLabel}</span>
                  {group.capacity && (
                    <>
                      <span aria-hidden="true" className="text-black/30">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#0A0A0B]/70">
                        <Users className="w-3.5 h-3.5" />
                        {group.capacity}
                      </span>
                    </>
                  )}
                </div>

                <h3 className="font-display text-3xl font-bold uppercase tracking-tight text-[#0A0A0B] mb-2">
                  {group.title}
                </h3>

                <div className="flex items-start gap-2 text-xs sm:text-sm font-medium text-[#0A0A0B]/75 mb-5 tabular-nums">
                  <Clock className="w-4 h-4 text-[#C49A45] shrink-0 mt-0.5" />
                  <span>{group.schedule}</span>
                </div>

                <p className="text-base font-bold text-[#0A0A0B] mb-2">
                  {group.headline}
                </p>

                <p className="text-sm text-[#0A0A0B]/75 leading-relaxed mb-4">
                  {group.intro}
                </p>

                <ul className="space-y-2 mb-4">
                  {group.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm font-medium text-[#0A0A0B]"
                    >
                      <Check className="w-4 h-4 text-[#E1431E] shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-sm text-[#0A0A0B]/75 leading-relaxed mb-6">
                  {group.closing}
                </p>
              </div>

              <div className="pt-5 border-t border-black/10">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0A0A0B] mb-1">
                  {group.highlightTitle}
                </p>
                <p className="text-xs sm:text-sm text-[#0A0A0B]/70 leading-relaxed">
                  {group.highlightText}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* SUBSECTION – NOS JEUNES CHAMPIONS + CARROUSEL */}
        <div className="bg-[#151518] text-white rounded-xl border border-black/15 p-6 sm:p-10 mb-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C49A45] mb-2">
                <Trophy className="w-4 h-4" />
                <span>Palmarès Jeunes Victory Academy</span>
              </div>
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white leading-none mb-2">
                Nos jeunes champions
              </h3>
              <p className="text-sm sm:text-base text-white/80">
                Depuis la création de notre section jeunes, une chose est claire : la victoire, ça se transmet.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              <button
                type="button"
                onClick={prevChampion}
                aria-label="Catégorie champion précédente"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/20 hover:border-white text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs text-white/65 px-2 tabular-nums">
                0{championIndex + 1} / 0{CHAMPIONS_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={nextChampion}
                aria-label="Catégorie champion suivante"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-white/20 hover:border-white text-white transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Carousel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-10">
            <div className="lg:col-span-7 relative overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0B]">
              <div
                className="flex transition-transform duration-300 ease-out h-full"
                style={{ transform: `translateX(-${championIndex * 100}%)` }}
              >
                {CHAMPIONS_SLIDES.map((slide) => (
                  <div
                    key={slide.id}
                    className="w-full shrink-0 relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px]"
                  >
                    <img
                      src={slide.image}
                      alt={slide.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[center_20%]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/35 to-transparent"
                    />
                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#C49A45] mb-1">
                        {slide.category}
                      </p>
                      <h4 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white mb-1">
                        {slide.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-white/80 tabular-nums">
                        {slide.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selector list & Key Podium Counters */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                {CHAMPIONS_SLIDES.map((slide, idx) => {
                  const active = idx === championIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setChampionIndex(idx)}
                      className={`w-full text-left p-4 rounded-lg border transition-colors ${
                        active
                          ? 'bg-[#0A0A0B] border-[#C49A45] text-white'
                          : 'bg-white/5 border-white/10 text-white/75 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <p className="font-display text-lg font-bold uppercase tracking-tight">
                        {slide.title}
                      </p>
                      <p className="text-xs text-white/65 mt-0.5 tabular-nums">
                        {slide.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-[#0A0A0B] border border-white/10 rounded-lg p-4">
                  <p className="font-mono text-2xl font-bold text-[#C49A45] tabular-nums">
                    +60
                  </p>
                  <p className="text-xs text-white/70">Titres remportés</p>
                </div>
                <div className="bg-[#0A0A0B] border border-white/10 rounded-lg p-4">
                  <p className="font-mono text-2xl font-bold text-white tabular-nums">
                    18
                  </p>
                  <p className="text-xs text-white/70">
                    Titres & podiums nationaux
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Narrative Copy */}
          <div className="pt-8 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-white/80 leading-relaxed">
              <p>
                Plus de 60 titres remportés : 27 champions et vice-champions de Seine-et-Marne, 25 d’Île-de-France, 1 championne et 10 vice-champions de France en Boxe Française. En Kick-Boxing nous comptons 5 champions d’Île-de-France, 4 champions et 1 vice-champion de France, 2 vainqueurs de la coupe de France. Nos jeunes montent sur le ring, et ils montent sur les podiums.
              </p>
              <p>
                Ce n’est pas un hasard. C’est le résultat d’une méthode : un encadrement technique, exigeant et bienveillant, où chaque enfant progresse à son rythme, sans jamais être seul. Chez nous, on ne forme pas juste des compétiteurs, on construit des jeunes qui savent se dépasser.
              </p>
            </div>

            <div className="lg:col-span-5 bg-[#0A0A0B] border border-white/10 rounded-xl p-6 space-y-3">
              <p className="text-sm text-white/80 leading-relaxed">
                Et parce que leurs résultats nous poussent à voir plus loin, on a ouvert une section Boxe Anglaise et une section Kick Boxing dédiées aux 14-18 ans. De nouvelles disciplines, de nouveaux défis, la même passion.
              </p>
              <p className="text-sm font-semibold text-white">
                Chaque médaille est une victoire. Chaque jeune est un futur champion.
              </p>
              <p className="font-display text-xl font-bold uppercase tracking-wide text-[#C49A45]">
                My small victory is always a victory !
              </p>
            </div>
          </div>
        </div>

        {/* Annual Pricing Table */}
        <div className="bg-[#0A0A0B] text-white rounded-xl border border-black/15 overflow-hidden">
          <div className="px-6 sm:px-8 py-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
                Tarifs annuels Boxin’Kids & Ados
              </h3>
              <p className="text-xs sm:text-sm text-[#C49A45] font-medium mt-1">
                Fratrie : -50 € sur le 2ème enfant · Pré-inscriptions ouvertes
              </p>
            </div>

            <a
              href={`mailto:${clubInfo.email}?subject=Pr%C3%A9-inscription%20Boxin%27Kids`}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-white/25 hover:border-white text-white rounded-md transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <Mail className="w-3.5 h-3.5 text-[#C49A45]" />
              <span>{clubInfo.email}</span>
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/55">
                  <th className="py-4 px-6 sm:px-8 font-semibold">Formule</th>
                  <th className="py-4 px-6 font-semibold">
                    Disciplines incluses
                  </th>
                  <th className="py-4 px-6 sm:px-8 font-semibold text-right">
                    Tarif annuel
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {KIDS_PRICING_ROWS.map((row) => (
                  <tr
                    key={row.formula}
                    className={
                      row.badge ? 'bg-[#151518]' : 'hover:bg-white/[0.02]'
                    }
                  >
                    <td className="py-5 px-6 sm:px-8 align-top">
                      <span className="font-display text-xl font-bold uppercase text-white block">
                        {row.formula}
                      </span>
                      {row.badge && (
                        <span className="text-xs font-semibold text-[#C49A45]">
                          {row.badge}
                        </span>
                      )}
                    </td>
                    <td className="py-5 px-6 align-top">
                      <p className="font-medium text-white">{row.included}</p>
                      <p className="text-xs text-white/65 mt-1">{row.note}</p>
                    </td>
                    <td className="py-5 px-6 sm:px-8 align-top text-right">
                      <span className="font-mono text-2xl font-bold text-white tabular-nums whitespace-nowrap">
                        {row.price}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-6 sm:px-8 py-5 bg-[#151518] border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="text-xs text-white/70 space-y-1">
              <p>
                * Boxe anglaise et Kick boxing réservés aux ados (14–18 ans).
              </p>
              <p>
                Pour plus d’infos contactez :{' '}
                <a
                  href={`mailto:${clubInfo.email}`}
                  className="text-[#C49A45] underline hover:text-white"
                >
                  {clubInfo.email}
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={clubInfo.resamaniaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversion('click_trial_booking', {
                    location: 'boxin_kids_section',
                  })
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
              >
                <span>Pré-inscription sur Résamania</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
