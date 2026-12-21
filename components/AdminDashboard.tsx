'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  ClubData,
  PricingCategory,
  PricingPlan,
} from '@/lib/club-types';
import GoogleDriveWorkspace from '@/components/GoogleDriveWorkspace';

interface AdminDashboardProps {
  initialData: ClubData;
}

type AdminTab =
  | 'infos'
  | 'tarifs'
  | 'disciplines'
  | 'coachs'
  | 'avis'
  | 'photos'
  | 'faq'
  | 'drive';

export default function AdminDashboard({ initialData }: AdminDashboardProps) {
  const [data, setData] = useState<ClubData>(initialData);
  const [passcode, setPasscode] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('tarifs');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError('Veuillez saisir le code d’accès.');
      return;
    }

    // Verify passcode against PUT endpoint using current data state
    try {
      const res = await fetch('/api/club-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode.trim(),
        },
        body: JSON.stringify({ data }),
      });

      if (res.status === 401) {
        setAuthError('Code d’accès invalide.');
        return;
      }

      if (!res.ok) {
        setAuthError('Erreur lors de la vérification.');
        return;
      }

      setUnlocked(true);
    } catch {
      setAuthError('Erreur réseau.');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/club-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode.trim(),
        },
        body: JSON.stringify({ data }),
      });
      const json = (await res.json()) as ClubData & { error?: string };
      if (!res.ok) {
        setErrorMessage(json.error || 'Échec de l’enregistrement.');
      } else {
        setData(json);
        setStatusMessage(
          'Modifications enregistrées et publiées immédiatement sur le site.'
        );
      }
    } catch {
      setErrorMessage('Impossible de joindre le serveur.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/club-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode.trim(),
        },
        body: JSON.stringify({ action: 'reset' }),
      });
      const json = (await res.json()) as ClubData & { error?: string };
      if (!res.ok) {
        setErrorMessage(json.error || 'Échec de la réinitialisation.');
      } else {
        setData(json);
        setStatusMessage('Données officielles par défaut restaurées.');
      }
    } catch {
      setErrorMessage('Erreur réseau.');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `victory-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#151518] border border-white/10 rounded-xl p-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour au site</span>
          </Link>

          <div className="flex items-center gap-3 mb-4">
            <Lock className="w-5 h-5 text-[#C49A45]" />
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Administration Club
            </h1>
          </div>
          <p className="text-sm text-white/70 mb-6">
            Espace réservé à l’équipe Victory Academy pour mettre à jour les tarifs, disciplines, coachs, avis, photos et horaires. Code par défaut : <span className="font-mono text-[#C49A45]">VICTORY2026</span>
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-medium text-white/80 mb-1.5"
              >
                Code d’accès
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Saisir le code"
                className="w-full px-3.5 py-2.5 text-sm bg-[#0A0A0B] border border-white/15 focus:border-[#E1431E] rounded-md text-white outline-none"
              />
            </div>

            {authError && (
              <p className="text-xs text-[#FF8A70] bg-[#E1431E]/15 border border-[#E1431E]/35 rounded-md px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full px-4 py-3 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors"
            >
              Déverrouiller l’éditeur
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white">
      <header className="sticky top-0 z-30 bg-[#151518] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/70 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voir le site</span>
            </Link>
            <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
              Administration Victory Academy
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white/10 hover:bg-white/15 text-white rounded-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exporter JSON</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-white/20 hover:border-white/40 text-white rounded-md transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Réinitialiser</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Enregistrement...' : 'Enregistrer'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-3 flex flex-wrap gap-1.5">
          {(
            [
              { id: 'tarifs', label: 'Tarifs & Formules' },
              { id: 'disciplines', label: 'Disciplines' },
              { id: 'coachs', label: 'Coachs' },
              { id: 'avis', label: 'Avis adhérents' },
              { id: 'photos', label: 'Photos & Résamania' },
              { id: 'infos', label: 'Infos & Horaires' },
              { id: 'faq', label: 'FAQ' },
              { id: 'drive', label: 'Google Drive' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#C49A45] text-[#0A0A0B]'
                  : 'bg-[#0A0A0B] text-white/75 hover:text-white border border-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {statusMessage && (
          <div className="flex items-center gap-2 bg-[#151518] border border-[#C49A45]/60 text-[#C49A45] px-4 py-3 rounded-lg text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="bg-[#E1431E]/15 border border-[#E1431E]/50 text-[#FF8A70] px-4 py-3 rounded-lg text-sm">
            {errorMessage}
          </div>
        )}

        {/* TAB: TARIFS */}
        {activeTab === 'tarifs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold uppercase">
                Tarifs et Formules ({data.pricingPlans.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  const newPlan: PricingPlan = {
                    id: `plan-${Date.now()}`,
                    category: 'carte',
                    name: 'Nouvelle formule',
                    price: 'À définir',
                    commitment: 'Sans engagement',
                    sessionsOrCredits: 'À préciser',
                    services: ['Accès cours collectifs'],
                    conditions: 'Conditions du club',
                    isFeatured: false,
                    bookingUrl: data.clubInfo.resamaniaUrl,
                  };
                  setData((prev) => ({
                    ...prev,
                    pricingPlans: [...prev.pricingPlans, newPlan],
                  }));
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase bg-white text-[#0A0A0B] hover:bg-[#C49A45] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une formule</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {data.pricingPlans.map((plan, idx) => (
                <div
                  key={plan.id}
                  className="bg-[#151518] border border-white/10 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <select
                      value={plan.category}
                      onChange={(e) => {
                        const val = e.target.value as PricingCategory;
                        setData((prev) => ({
                          ...prev,
                          pricingPlans: prev.pricingPlans.map((p, i) =>
                            i === idx ? { ...p, category: val } : p
                          ),
                        }));
                      }}
                      className="px-2.5 py-1.5 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                    >
                      <option value="carte">Formules à la carte</option>
                      <option value="abonnement">Abonnements</option>
                      <option value="coaching">Coaching personnalisé</option>
                    </select>

                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs text-white/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={plan.isFeatured}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setData((prev) => ({
                              ...prev,
                              pricingPlans: prev.pricingPlans.map((p, i) =>
                                i === idx ? { ...p, isFeatured: checked } : p
                              ),
                            }));
                          }}
                          className="accent-[#C49A45]"
                        />
                        <span>Recommandée</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setData((prev) => ({
                            ...prev,
                            pricingPlans: prev.pricingPlans.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        aria-label="Supprimer cette formule"
                        className="text-white/50 hover:text-[#E1431E]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={plan.name}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          pricingPlans: prev.pricingPlans.map((p, i) =>
                            i === idx ? { ...p, name: e.target.value } : p
                          ),
                        }))
                      }
                      placeholder="Nom de la formule"
                      className="px-3 py-2 text-sm bg-[#0A0A0B] border border-white/15 rounded text-white"
                    />
                    <input
                      type="text"
                      value={plan.price}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          pricingPlans: prev.pricingPlans.map((p, i) =>
                            i === idx ? { ...p, price: e.target.value } : p
                          ),
                        }))
                      }
                      placeholder="Prix (ex. 75 € / mois)"
                      className="px-3 py-2 text-sm bg-[#0A0A0B] border border-white/15 rounded text-white"
                    />
                    <input
                      type="text"
                      value={plan.studentPrice || ''}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          pricingPlans: prev.pricingPlans.map((p, i) =>
                            i === idx
                              ? { ...p, studentPrice: e.target.value }
                              : p
                          ),
                        }))
                      }
                      placeholder="Tarif étudiant (optionnel)"
                      className="px-3 py-2 text-sm bg-[#0A0A0B] border border-white/15 rounded text-white"
                    />
                    <input
                      type="text"
                      value={plan.commitment}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          pricingPlans: prev.pricingPlans.map((p, i) =>
                            i === idx ? { ...p, commitment: e.target.value } : p
                          ),
                        }))
                      }
                      placeholder="Engagement"
                      className="px-3 py-2 text-sm bg-[#0A0A0B] border border-white/15 rounded text-white"
                    />
                  </div>

                  <input
                    type="text"
                    value={plan.sessionsOrCredits}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        pricingPlans: prev.pricingPlans.map((p, i) =>
                          i === idx
                            ? { ...p, sessionsOrCredits: e.target.value }
                            : p
                        ),
                      }))
                    }
                    placeholder="Nombre de séances / crédits"
                    className="w-full px-3 py-2 text-sm bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />

                  <textarea
                    rows={2}
                    value={plan.services.join('\n')}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        pricingPlans: prev.pricingPlans.map((p, i) =>
                          i === idx
                            ? {
                                ...p,
                                services: e.target.value
                                  .split('\n')
                                  .filter(Boolean),
                              }
                            : p
                        ),
                      }))
                    }
                    placeholder="Services inclus (1 par ligne)"
                    className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />

                  <input
                    type="text"
                    value={plan.conditions}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        pricingPlans: prev.pricingPlans.map((p, i) =>
                          i === idx ? { ...p, conditions: e.target.value } : p
                        ),
                      }))
                    }
                    placeholder="Conditions applicables"
                    className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: DISCIPLINES */}
        {activeTab === 'disciplines' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {data.disciplines.map((d, idx) => (
              <div
                key={d.slug}
                className="bg-[#151518] border border-white/10 rounded-xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#C49A45]">
                    /disciplines/{d.slug}
                  </span>
                </div>
                <input
                  type="text"
                  value={d.name}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      disciplines: prev.disciplines.map((item, i) =>
                        i === idx ? { ...item, name: e.target.value } : item
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-semibold bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
                <textarea
                  rows={2}
                  value={d.shortDescription}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      disciplines: prev.disciplines.map((item, i) =>
                        i === idx
                          ? { ...item, shortDescription: e.target.value }
                          : item
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
                <textarea
                  rows={3}
                  value={d.fullDescription}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      disciplines: prev.disciplines.map((item, i) =>
                        i === idx
                          ? { ...item, fullDescription: e.target.value }
                          : item
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={d.image}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        disciplines: prev.disciplines.map((item, i) =>
                          i === idx ? { ...item, image: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="URL image"
                    className="px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />
                  <input
                    type="text"
                    value={d.bookingUrl}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        disciplines: prev.disciplines.map((item, i) =>
                          i === idx
                            ? { ...item, bookingUrl: e.target.value }
                            : item
                        ),
                      }))
                    }
                    placeholder="Lien Résamania"
                    className="px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: COACHS */}
        {activeTab === 'coachs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {data.coaches.map((coach, idx) => (
              <div
                key={coach.id}
                className="bg-[#151518] border border-white/10 rounded-xl p-5 space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={coach.name}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        coaches: prev.coaches.map((c, i) =>
                          i === idx ? { ...c, name: e.target.value } : c
                        ),
                      }))
                    }
                    placeholder="Prénom"
                    className="px-3 py-2 text-sm font-semibold bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />
                  <input
                    type="text"
                    value={coach.role}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        coaches: prev.coaches.map((c, i) =>
                          i === idx ? { ...c, role: e.target.value } : c
                        ),
                      }))
                    }
                    placeholder="Rôle"
                    className="px-3 py-2 text-sm bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />
                </div>
                <input
                  type="text"
                  value={coach.photo}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      coaches: prev.coaches.map((c, i) =>
                        i === idx ? { ...c, photo: e.target.value } : c
                      ),
                    }))
                  }
                  placeholder="Chemin ou URL photo"
                  className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
                <input
                  type="text"
                  value={coach.specialties.join(', ')}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      coaches: prev.coaches.map((c, i) =>
                        i === idx
                          ? {
                              ...c,
                              specialties: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : c
                      ),
                    }))
                  }
                  placeholder="Spécialités séparées par virgule"
                  className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
                <textarea
                  rows={2}
                  value={coach.credentials.join('\n')}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      coaches: prev.coaches.map((c, i) =>
                        i === idx
                          ? {
                              ...c,
                              credentials: e.target.value
                                .split('\n')
                                .filter(Boolean),
                            }
                          : c
                      ),
                    }))
                  }
                  placeholder="Diplômes et palmarès vérifiés (1 par ligne)"
                  className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
                <textarea
                  rows={2}
                  value={coach.bio}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      coaches: prev.coaches.map((c, i) =>
                        i === idx ? { ...c, bio: e.target.value } : c
                      ),
                    }))
                  }
                  placeholder="Courte présentation"
                  className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
              </div>
            ))}
          </div>
        )}

        {/* TAB: AVIS */}
        {activeTab === 'avis' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold uppercase">
                Avis adhérents ({data.reviews.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData((prev) => ({
                    ...prev,
                    reviews: [
                      ...prev.reviews,
                      {
                        id: `avis-${Date.now()}`,
                        author: 'Prénom N.',
                        source: 'Google Avis · Serris',
                        rating: 5,
                        dateLabel: 'Avis vérifié',
                        comment: '',
                        verified: true,
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase bg-white text-[#0A0A0B] hover:bg-[#C49A45] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter un avis</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {data.reviews.map((rev, idx) => (
                <div
                  key={rev.id}
                  className="bg-[#151518] border border-white/10 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <input
                      type="text"
                      value={rev.author}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          reviews: prev.reviews.map((r, i) =>
                            i === idx ? { ...r, author: e.target.value } : r
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm font-semibold bg-[#0A0A0B] border border-white/15 rounded text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setData((prev) => ({
                          ...prev,
                          reviews: prev.reviews.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-white/50 hover:text-[#E1431E]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={rev.source}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          reviews: prev.reviews.map((r, i) =>
                            i === idx ? { ...r, source: e.target.value } : r
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                    />
                    <input
                      type="text"
                      value={rev.dateLabel}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          reviews: prev.reviews.map((r, i) =>
                            i === idx ? { ...r, dateLabel: e.target.value } : r
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={rev.comment}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        reviews: prev.reviews.map((r, i) =>
                          i === idx ? { ...r, comment: e.target.value } : r
                        ),
                      }))
                    }
                    placeholder="Texte de l’avis Google autorisé"
                    className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: PHOTOS & RESAMANIA */}
        {activeTab === 'photos' && (
          <div className="space-y-8">
            <div className="bg-[#151518] border border-white/10 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold uppercase">
                Photographies principales du site
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-white/70 mb-1">
                    Image Hero (Bloc 1)
                  </label>
                  <input
                    type="text"
                    value={data.clubInfo.heroImage}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        clubInfo: {
                          ...prev.clubInfo,
                          heroImage: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-white/70 mb-1">
                    Image Séance d’essai (Bloc 4)
                  </label>
                  <input
                    type="text"
                    value={data.clubInfo.trialImage}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        clubInfo: {
                          ...prev.clubInfo,
                          trialImage: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-[#151518] border border-white/10 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold uppercase">
                Captures d’écran Résamania (4 étapes)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.resamaniaSteps.map((step, idx) => (
                  <div
                    key={step.stepNumber}
                    className="bg-[#0A0A0B] border border-white/10 rounded-lg p-4 space-y-2.5"
                  >
                    <p className="text-xs font-semibold text-[#C49A45]">
                      Étape {step.stepNumber} — {step.title}
                    </p>
                    <input
                      type="text"
                      value={step.screenshotUrl}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          resamaniaSteps: prev.resamaniaSteps.map((s, i) =>
                            i === idx
                              ? { ...s, screenshotUrl: e.target.value }
                              : s
                          ),
                        }))
                      }
                      placeholder="URL ou chemin /images/... de la capture Résamania"
                      className="w-full px-3 py-2 text-xs bg-[#151518] border border-white/15 rounded text-white"
                    />
                    <textarea
                      rows={2}
                      value={step.description}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          resamaniaSteps: prev.resamaniaSteps.map((s, i) =>
                            i === idx
                              ? { ...s, description: e.target.value }
                              : s
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-[#151518] border border-white/15 rounded text-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#151518] border border-white/10 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold uppercase">
                Galerie Installations (400 m²)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.facilityPhotos.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="bg-[#0A0A0B] border border-white/10 rounded-lg p-4 space-y-2"
                  >
                    <input
                      type="text"
                      value={photo.label}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          facilityPhotos: prev.facilityPhotos.map((p, i) =>
                            i === idx ? { ...p, label: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full px-3 py-1.5 text-xs font-semibold bg-[#151518] border border-white/15 rounded text-white"
                    />
                    <input
                      type="text"
                      value={photo.url}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          facilityPhotos: prev.facilityPhotos.map((p, i) =>
                            i === idx ? { ...p, url: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full px-3 py-1.5 text-xs bg-[#151518] border border-white/15 rounded text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: INFOS & HORAIRES */}
        {activeTab === 'infos' && (
          <div className="bg-[#151518] border border-white/10 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                { key: 'heroTitle', label: 'Titre principal Hero' },
                { key: 'heroSubtitle', label: 'Sous-titre Hero' },
                { key: 'address', label: 'Adresse' },
                { key: 'postalCode', label: 'Code postal' },
                { key: 'city', label: 'Ville' },
                { key: 'phonePrimary', label: 'Téléphone 1' },
                { key: 'phoneSecondary', label: 'Téléphone 2' },
                { key: 'whatsappUrl', label: 'Lien WhatsApp' },
                { key: 'email', label: 'E-mail' },
                { key: 'resamaniaUrl', label: 'Lien officiel Résamania' },
                { key: 'hoursWeek', label: 'Horaires Lundi – Samedi' },
                { key: 'hoursSunday', label: 'Horaires Dimanche' },
                { key: 'googleRating', label: 'Note Google vérifiée' },
                { key: 'googleReviewsCount', label: 'Nombre d’avis Google' },
                { key: 'parkingInfo', label: 'Information Parking & Accès' },
                { key: 'instagramUrl', label: 'Lien Instagram' },
              ] as const
            ).map((field) => (
              <div key={field.key}>
                <label className="block text-xs text-white/70 mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={data.clubInfo[field.key]}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      clubInfo: {
                        ...prev.clubInfo,
                        [field.key]: e.target.value,
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
              </div>
            ))}
          </div>
        )}

        {/* TAB: FAQ */}
        {activeTab === 'faq' && (
          <div className="space-y-4">
            {data.faqs.map((faq, idx) => (
              <div
                key={faq.id}
                className="bg-[#151518] border border-white/10 rounded-xl p-5 space-y-2.5"
              >
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      faqs: prev.faqs.map((f, i) =>
                        i === idx ? { ...f, question: e.target.value } : f
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-semibold bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      faqs: prev.faqs.map((f, i) =>
                        i === idx ? { ...f, answer: e.target.value } : f
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 rounded text-white"
                />
              </div>
            ))}
          </div>
        )}

        {/* TAB: GOOGLE DRIVE */}
        {activeTab === 'drive' && (
          <GoogleDriveWorkspace
            clubData={data}
            onRestoreClubData={(restored) => {
              setData(restored);
              setStatusMessage(
                'Sauvegarde Google Drive chargée dans l’éditeur. Cliquez sur « Enregistrer » pour publier.'
              );
            }}
            compactHeader
          />
        )}
      </main>
    </div>
  );
}
