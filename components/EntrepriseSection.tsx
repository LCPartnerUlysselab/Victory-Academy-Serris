'use client';

import {
  ArrowRight,
  Building2,
  Camera,
  Car,
  Check,
  Clock,
  Dumbbell,
  MapPin,
  Sparkles,
  TrainFront,
  Users,
} from 'lucide-react';
import { trackConversion } from '@/lib/analytics';

export default function EntrepriseSection() {
  const handleQuoteClick = (source: string) => {
    trackConversion('click_plan_select', {
      plan_id: `entreprise_${source}`,
      plan_name: 'Demander un devis Entreprise',
    });
  };

  return (
    <section
      id="entreprises"
      className="bg-[#F7F7F5] text-[#0A0A0B] py-20 lg:py-28 border-b border-black/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header / Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b38849] mb-3">
              Entreprises · Team Building & Tournages
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#0A0A0B] leading-[0.98] mb-4"
              style={{ textWrap: 'balance' }}
            >
              Boostez vos équipes, round après round
            </h2>
            <p className="text-base sm:text-lg font-semibold text-[#0A0A0B] mb-3">
              Team building sport ludique pour vos équipes
            </p>
            <p className="text-base text-[#0A0A0B]/75 leading-relaxed mb-8 max-w-2xl">
              Toute l’année, vos équipes encaissent. Le temps d’une séance, ce sont elles qui frappent.
            </p>

            <div>
              <a
                href="#formulaire-contact"
                onClick={() => handleQuoteClick('hero')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
              >
                <span>Demander un devis</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] lg:h-full rounded-xl overflow-hidden border border-black/10 bg-[#151518] relative">
              <img
                src="/assets/aistudio/Boostez_vos_e_pquipes_cfa75f92.jpeg"
                alt="Séance de team building sportif avec les coachs Victory Academy à Serris"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[center_25%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
              />
              <p className="absolute bottom-4 left-5 right-5 text-xs sm:text-sm font-medium text-white">
                400 m² à Serris (Val d’Europe) ou directement dans vos locaux
              </p>
            </div>
          </div>
        </div>

        {/* 1. Team building qui ne ressemble à aucun autre */}
        <div>
          <div className="max-w-2xl mb-8">
            <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#0A0A0B] mb-2">
              Un team building sportif qui ne ressemble à aucun autre
            </h3>
            <p className="text-sm sm:text-base text-[#0A0A0B]/75">
              Oubliez l’escape game et le bowling. Ici, vos équipes vivent une vraie expérience, encadrée par des champions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-black/10 rounded-xl p-6">
              <Users className="w-5 h-5 text-[#b38849] mb-4" />
              <h4 className="font-display text-2xl font-bold uppercase tracking-tight mb-2">
                Défis en équipe
              </h4>
              <p className="text-sm text-[#0A0A0B]/75 leading-relaxed">
                Ateliers chronométrés, défis caloriques, relais de frappes, combos à réussir ensemble : chaque équipe marque des points et vise la victoire.
              </p>
            </div>

            <div className="bg-white border border-black/10 rounded-xl p-6">
              <Dumbbell className="w-5 h-5 text-[#b38849] mb-4" />
              <h4 className="font-display text-2xl font-bold uppercase tracking-tight mb-2">
                Découverte de la boxe
              </h4>
              <p className="text-sm text-[#0A0A0B]/75 leading-relaxed">
                Échauffement, apprentissage des techniques de base, enchaînements au sac : l’essentiel de la boxe en une séance, accessible à tous.
              </p>
            </div>

            <div className="bg-white border border-black/10 rounded-xl p-6">
              <Sparkles className="w-5 h-5 text-[#b38849] mb-4" />
              <h4 className="font-display text-2xl font-bold uppercase tracking-tight mb-2">
                Votre séance clé en main
              </h4>
              <p className="text-sm text-[#0A0A0B]/75 leading-relaxed">
                Séminaire, soirée de fin d’année, intégration des nouveaux : on imagine avec vous le format qui colle à votre équipe. La boxe sans contact est notre format phare, mais nous proposons aussi du Pilates, du HIIT, du cross training et du Hyrox. Parfait pour installer un rendez-vous sportif régulier dans votre entreprise après le team building.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Boxe sans contact + Pourquoi votre équipe va adorer */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#151518] text-white border border-black/10 rounded-xl p-6 sm:p-8">
            <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white mb-3">
              La boxe sans contact, c’est quoi ?
            </h3>
            <p className="text-sm text-white/80 leading-relaxed mb-5">
              Toute l’énergie de la boxe, sans les coups. Vos collaborateurs frappent dans des pattes d’ours, des sacs et des pads tenus par nos coachs, jamais les uns sur les autres.
            </p>
            <ul className="space-y-3 text-sm text-white/90">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
                <span>Aucun risque : personne ne prend de coup</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
                <span>Aucun niveau requis : du stagiaire au DG, tout le monde y va</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
                <span>Aucune appréhension : on apprend les bons gestes en quelques minutes</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
                <span>Un défouloir immédiat : le stress de la semaine part dans le sac</span>
              </li>
            </ul>
          </div>

          <div className="bg-white border border-black/10 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#0A0A0B] mb-4">
                Pourquoi votre équipe va adorer ?
              </h3>
              <ul className="space-y-3 text-sm text-[#0A0A0B]/85 mb-6">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
                  <span>
                    <strong>On rit ensemble.</strong> Le côté ludique fait tomber les barrières entre services et entre niveaux hiérarchiques.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
                  <span>
                    <strong>On se défoule.</strong> Frapper dans un sac est l’un des meilleurs antistress qui existent.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
                  <span>
                    <strong>On se dépasse.</strong> Chacun repart fier d’avoir réussi quelque chose de nouveau.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
                  <span>
                    <strong>On se rapproche.</strong> Encourager un collègue qui enchaîne ses frappes, ça crée des liens qu’aucune réunion ne crée.
                  </span>
                </li>
              </ul>
            </div>

            <p className="text-xs sm:text-sm text-[#0A0A0B]/70 pt-4 border-t border-black/10 leading-relaxed">
              La science le confirme : l’effort libère de la dopamine, des endorphines et de la sérotonine. Vos collaborateurs reviennent au bureau plus détendus, plus motivés et plus soudés.
            </p>
          </div>
        </div>

        {/* 3. Chez nous ou chez vous + Et pour aller plus loin */}
        <div className="space-y-8">
          <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#0A0A0B]">
            Chez nous ou chez vous, à vous de choisir
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-black/10 rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-[#b38849] mb-3">
                <MapPin className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Option 1 · Sur place
                </span>
              </div>
              <h4 className="font-display text-2xl font-bold uppercase tracking-tight mb-2">
                Dans notre salle à Serris (77)
              </h4>
              <p className="text-sm text-[#0A0A0B]/75 mb-4">
                400 m² dédiés à la boxe et au fitness, au cœur du Val d’Europe.
              </p>
              <ul className="space-y-2 text-sm text-[#0A0A0B]/85">
                <li className="flex items-center gap-2">
                  <TrainFront className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>À 30 minutes de Paris en RER A</span>
                </li>
                <li className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>Parking gratuit</span>
                </li>
              </ul>
            </div>

            <div className="bg-white border border-black/10 rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-[#b38849] mb-3">
                <Building2 className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Option 2 · En entreprise
                </span>
              </div>
              <h4 className="font-display text-2xl font-bold uppercase tracking-tight mb-2">
                Dans vos locaux
              </h4>
              <p className="text-sm text-[#0A0A0B]/75 mb-4">
                Nos coachs débarquent avec le matériel. Une salle de réunion, une terrasse ou un espace détente suffit.
              </p>
              <ul className="space-y-2 text-sm text-[#0A0A0B]/85">
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>Séances de 45 minutes à 1 heure</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>Idéal à la pause déjeuner ou en fin de journée</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>Aucun équipement à prévoir de votre côté</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Et pour aller plus loin */}
          <div className="bg-white border border-black/10 rounded-xl p-6 sm:p-8">
            <div className="max-w-3xl mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b38849] mb-2">
                Et pour aller plus loin
              </p>
              <p className="text-base text-[#0A0A0B]/80 leading-relaxed">
                Le team building a fait l’unanimité ? Installez la boxe dans le quotidien de vos équipes. Nos coachs viennent dans vos locaux à jour et heure fixes, chaque semaine, pour des séances qui deviennent vite le moment le plus attendu de l’agenda.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              <div className="bg-[#F7F7F5] rounded-lg p-4 border border-black/5">
                <h4 className="font-semibold text-sm text-[#0A0A0B] mb-1">
                  Un créneau qui vous ressemble
                </h4>
                <p className="text-xs text-[#0A0A0B]/70 leading-relaxed">
                  Pause déjeuner, début ou fin de journée : vous choisissez le jour et l’heure, on s’adapte à votre rythme.
                </p>
              </div>
              <div className="bg-[#F7F7F5] rounded-lg p-4 border border-black/5">
                <h4 className="font-semibold text-sm text-[#0A0A0B] mb-1">
                  Le même coach, semaine après semaine
                </h4>
                <p className="text-xs text-[#0A0A0B]/70 leading-relaxed">
                  Un coach dédié qui connaît vos collaborateurs, suit leur progression et adapte chaque séance au groupe.
                </p>
              </div>
              <div className="bg-[#F7F7F5] rounded-lg p-4 border border-black/5">
                <h4 className="font-semibold text-sm text-[#0A0A0B] mb-1">
                  Des séances variées
                </h4>
                <p className="text-xs text-[#0A0A0B]/70 leading-relaxed">
                  Boxe sans contact, HIIT, Pilates, cross training : on alterne les disciplines pour que personne ne se lasse.
                </p>
              </div>
              <div className="bg-[#F7F7F5] rounded-lg p-4 border border-black/5">
                <h4 className="font-semibold text-sm text-[#0A0A0B] mb-1">
                  Zéro logistique pour vous
                </h4>
                <p className="text-xs text-[#0A0A0B]/70 leading-relaxed">
                  On vient avec le matériel. Vous fournissez l’espace, on s’occupe du reste.
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#0A0A0B]/70">
              Séances de 45 minutes à 1 heure, accessibles à tous les niveaux. Fréquence et engagement à définir ensemble, selon vos besoins et votre budget.
            </p>
          </div>
        </div>

        {/* 4. Location de salle de boxe pour tournages */}
        <div className="bg-[#0A0A0B] text-white rounded-xl border border-black/15 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[260px]">
            <img
              src="/assets/aistudio/Location_de_salle_0a05ed40.jpeg"
              alt="Tournage vidéo en cours sur le ring de boxe à Victory Academy Serris"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0A0A0B]"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#b38849] mb-2">
                <Camera className="w-4 h-4" />
                <span>Un décor qui a du punch</span>
              </div>
              <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-3">
                Location de salle de boxe pour tournages
              </h3>
              <p className="text-sm text-white/80 leading-relaxed mb-4">
                400 m² de sacs de frappe, de ring et d’ambiance brute à Serris (77), à 30 minutes de Paris. Le décor idéal pour donner du caractère à vos images.
              </p>
              <p className="text-sm font-semibold text-white mb-2">
                Un lieu de tournage authentique aux portes de Paris
              </p>
              <p className="text-sm text-white/75 leading-relaxed mb-5">
                Vous cherchez un décor sportif, urbain et intense ? Victory Academy est une vraie salle de boxe, pas un studio reconstitué. Sacs de frappe, ring olympique, matériel de combat et de fitness : tout est déjà là pour donner de la crédibilité et de l’énergie à vos images.
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-white/90 mb-5">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>400 m² d’espace modulable</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>À 30 minutes de Paris en RER A</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>Parking gratuit pour vos véhicules et matériel</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#b38849] shrink-0" />
                  <span>Accès facile pour le chargement du matériel</span>
                </li>
              </ul>

              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Chaque tournage est unique. Nous adaptons la location à votre projet : durée (heure, demi-journée, journée), taille de l’équipe, besoins techniques et créneaux. Envoyez-nous votre projet et vos dates, on vous répond avec un devis sur mesure !
              </p>
            </div>

            <div>
              <a
                href="#formulaire-contact"
                onClick={() => handleQuoteClick('tournage')}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors whitespace-nowrap"
              >
                <span>Demander un devis</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
