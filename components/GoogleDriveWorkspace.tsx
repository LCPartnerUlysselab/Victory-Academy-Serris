'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  Check,
  ChevronRight,
  CloudUpload,
  Copy,
  Database,
  Download,
  ExternalLink,
  File as FileIcon,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '@/lib/google-drive-auth';
import type { ClubData } from '@/lib/club-types';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  createdTime?: string;
  webViewLink?: string;
  webContentLink?: string;
  iconLink?: string;
  thumbnailLink?: string;
  parents?: string[];
  starred?: boolean;
  trashed?: boolean;
  owners?: { displayName?: string; emailAddress?: string }[];
}

interface DriveActivityItem {
  timestamp?: string;
  primaryActionDetail?: Record<string, unknown>;
  actors?: Array<{ user?: { knownUser?: { personName?: string } } }>;
  targets?: Array<{
    driveItem?: { name?: string; title?: string; mimeType?: string };
  }>;
}

type DriveFilterTab =
  | 'all'
  | 'images'
  | 'docs'
  | 'starred'
  | 'trashed'
  | 'activity';

interface BreadcrumbItem {
  id: string;
  name: string;
}

interface PendingConfirmation {
  title: string;
  description: string;
  items?: string[];
  confirmLabel: string;
  variant: 'danger' | 'primary';
  execute: () => Promise<void>;
}

interface GoogleDriveWorkspaceProps {
  clubData?: ClubData;
  onRestoreClubData?: (restored: ClubData) => void;
  compactHeader?: boolean;
}

function formatFileSize(bytesStr?: string): string {
  if (!bytesStr) return '—';
  const bytes = Number(bytesStr);
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function describeActivityAction(detail?: Record<string, unknown>): string {
  if (!detail) return 'Activité Drive';
  if ('create' in detail) return 'Création';
  if ('edit' in detail) return 'Modification';
  if ('move' in detail) return 'Déplacement';
  if ('rename' in detail) return 'Renommage';
  if ('delete' in detail) return 'Suppression';
  if ('restore' in detail) return 'Restauration';
  if ('permissionChange' in detail) return 'Partage modifié';
  if ('comment' in detail) return 'Commentaire';
  return 'Mise à jour';
}

function getFileTypeLabel(mimeType: string): string {
  if (mimeType === 'application/vnd.google-apps.folder') return 'Dossier';
  if (mimeType === 'application/vnd.google-apps.document') return 'Google Docs';
  if (mimeType === 'application/vnd.google-apps.spreadsheet')
    return 'Google Sheets';
  if (mimeType === 'application/vnd.google-apps.presentation')
    return 'Google Slides';
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType === 'application/json') return 'JSON';
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('video/')) return 'Vidéo';
  return 'Fichier';
}

function DriveFileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType === 'application/vnd.google-apps.folder') {
    return <Folder className="w-5 h-5 text-[#b38849] shrink-0" />;
  }
  if (mimeType.startsWith('image/')) {
    return <ImageIcon className="w-5 h-5 text-sky-400 shrink-0" />;
  }
  if (mimeType === 'application/vnd.google-apps.spreadsheet') {
    return <FileSpreadsheet className="w-5 h-5 text-emerald-400 shrink-0" />;
  }
  if (
    mimeType === 'application/vnd.google-apps.document' ||
    mimeType === 'application/pdf' ||
    mimeType === 'application/json'
  ) {
    return <FileText className="w-5 h-5 text-amber-300 shrink-0" />;
  }
  return <FileIcon className="w-5 h-5 text-white/70 shrink-0" />;
}

export default function GoogleDriveWorkspace({
  clubData,
  onRestoreClubData,
  compactHeader = false,
}: GoogleDriveWorkspaceProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<DriveFilterTab>('all');
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { id: 'root', name: 'Mon Drive' },
  ]);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [activities, setActivities] = useState<DriveActivityItem[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameTarget, setRenameTarget] = useState<DriveFileItem | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [pendingConfirm, setPendingConfirm] =
    useState<PendingConfirmation | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentFolderId = breadcrumbs[breadcrumbs.length - 1]?.id || 'root';

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleUnauthorized = useCallback(() => {
    clearAccessToken();
    setToken(null);
    setNeedsAuth(true);
    setAuthNotice(
      'Votre session Google Drive a expiré ou nécessite une nouvelle autorisation. Veuillez vous reconnecter.'
    );
  }, []);

  const fetchDriveFiles = useCallback(
    async (pageTokenArg?: string, append = false) => {
      if (!token) return;
      setLoading(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams({
          filter: activeFilter === 'activity' ? 'all' : activeFilter,
          folderId: currentFolderId,
          search: searchQuery,
          pageSize: '40',
        });
        if (pageTokenArg) {
          params.set('pageToken', pageTokenArg);
        }

        const res = await fetch(`/api/drive/files?${params.toString()}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        });

        if (res.status === 401) {
          handleUnauthorized();
          return;
        }

        const data = (await res.json()) as {
          files?: DriveFileItem[];
          nextPageToken?: string;
          error?: string;
        };

        if (!res.ok) {
          setErrorMsg(
            data.error || 'Impossible de récupérer les fichiers Google Drive.'
          );
          return;
        }

        const fetched = data.files || [];
        setFiles((prev) => (append ? [...prev, ...fetched] : fetched));
        setNextPageToken(data.nextPageToken || null);
        if (!append) {
          setSelectedIds([]);
        }
      } catch {
        setErrorMsg('Erreur réseau lors de la communication avec Google Drive.');
      } finally {
        setLoading(false);
      }
    },
    [token, activeFilter, currentFolderId, searchQuery, handleUnauthorized]
  );

  const fetchDriveActivity = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/drive/activity', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      if (res.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = (await res.json()) as {
        activities?: DriveActivityItem[];
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(
          data.error || "Impossible de récupérer l'activité Google Drive."
        );
        return;
      }

      setActivities(data.activities || []);
    } catch {
      setErrorMsg("Erreur réseau lors du chargement de l'activité.");
    } finally {
      setLoading(false);
    }
  }, [token, handleUnauthorized]);

  useEffect(() => {
    if (!token || needsAuth) return;
    const timer = window.setTimeout(() => {
      if (activeFilter === 'activity') {
        void fetchDriveActivity();
      } else {
        void fetchDriveFiles();
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    token,
    needsAuth,
    activeFilter,
    currentFolderId,
    searchQuery,
    fetchDriveFiles,
    fetchDriveActivity,
  ]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setErrorMsg(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch {
      setAuthNotice(
        'La connexion Google a été annulée ou bloquée par le navigateur. Autorisez les fenêtres pop-up et réessayez.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setFiles([]);
    setActivities([]);
    setSelectedIds([]);
    setNeedsAuth(true);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newFolderName.trim()) return;
    setActionBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/drive/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'createFolder',
          name: newFolderName.trim(),
          parentId: currentFolderId,
        }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const json = (await res.json()) as { name?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || 'Échec de création du dossier.');
        return;
      }
      setNewFolderName('');
      setNewFolderOpen(false);
      setSuccessMsg(`Dossier « ${json.name || newFolderName.trim()} » créé.`);
      await fetchDriveFiles();
    } catch {
      setErrorMsg('Erreur lors de la création du dossier.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    e.target.value = '';
    if (!selectedFile || !token) return;

    const existingMatch = files.find(
      (f) => f.name.toLowerCase() === selectedFile.name.toLowerCase() && !f.trashed
    );

    const runUpload = async () => {
      setActionBusy(true);
      setErrorMsg(null);
      setSuccessMsg(null);
      try {
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('parentId', currentFolderId);

        const res = await fetch('/api/drive/files', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });
        if (res.status === 401) {
          handleUnauthorized();
          return;
        }
        const json = (await res.json()) as { name?: string; error?: string };
        if (!res.ok) {
          setErrorMsg(json.error || 'Échec du téléversement.');
          return;
        }
        setSuccessMsg(
          `Fichier « ${json.name || selectedFile.name} » envoyé sur Google Drive.`
        );
        await fetchDriveFiles();
      } catch {
        setErrorMsg('Erreur réseau pendant le téléversement.');
      } finally {
        setActionBusy(false);
      }
    };

    if (existingMatch) {
      setPendingConfirm({
        title: 'Téléverser un fichier portant le même nom ?',
        description: `Un fichier nommé « ${existingMatch.name} » existe déjà dans ce dossier. Voulez-vous continuer le téléversement ?`,
        items: [existingMatch.name],
        confirmLabel: 'Téléverser quand même',
        variant: 'primary',
        execute: runUpload,
      });
      return;
    }

    await runUpload();
  };

  const handleSaveClubBackupToDrive = async () => {
    if (!token) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    let dataToSave = clubData;
    if (!dataToSave) {
      try {
        const clubRes = await fetch('/api/club-data', { cache: 'no-store' });
        if (clubRes.ok) {
          dataToSave = (await clubRes.json()) as ClubData;
        }
      } catch {
        // handled below
      }
    }

    if (!dataToSave) {
      setErrorMsg('Impossible de lire les données du club pour la sauvegarde.');
      return;
    }

    const backupName = `victory-academy-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    const existing = files.find(
      (f) => f.name.toLowerCase() === backupName.toLowerCase() && !f.trashed
    );

    const executeBackup = async () => {
      setActionBusy(true);
      try {
        const endpoint = existing
          ? `/api/drive/files/${encodeURIComponent(existing.id)}`
          : '/api/drive/files';
        const method = existing ? 'PATCH' : 'POST';
        const payload = existing
          ? { jsonContent: dataToSave }
          : {
              action: 'saveJson',
              name: backupName,
              parentId: currentFolderId,
              content: dataToSave,
            };

        const res = await fetch(endpoint, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (res.status === 401) {
          handleUnauthorized();
          return;
        }

        const json = (await res.json()) as { error?: string };
        if (!res.ok) {
          setErrorMsg(json.error || 'Échec de la sauvegarde sur Google Drive.');
          return;
        }

        setSuccessMsg(
          existing
            ? `Sauvegarde « ${backupName} » mise à jour dans Google Drive.`
            : `Sauvegarde « ${backupName} » enregistrée dans Google Drive.`
        );
        await fetchDriveFiles();
      } catch {
        setErrorMsg('Erreur réseau lors de la sauvegarde sur Drive.');
      } finally {
        setActionBusy(false);
      }
    };

    if (existing) {
      setPendingConfirm({
        title: 'Mettre à jour la sauvegarde existante ?',
        description: `Le fichier « ${existing.name} » existe déjà dans ce dossier Google Drive. Confirmez-vous son remplacement par la configuration actuelle du club ?`,
        items: [existing.name],
        confirmLabel: 'Remplacer la sauvegarde',
        variant: 'primary',
        execute: executeBackup,
      });
    } else {
      await executeBackup();
    }
  };

  const handleBackupFullSiteToDrive = async () => {
    if (!token) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const archiveName = `victory-academy-site-${new Date()
      .toISOString()
      .slice(0, 10)}.tar.gz`;
    const existing = files.find(
      (f) => f.name.toLowerCase() === archiveName.toLowerCase() && !f.trashed
    );

    const executeSiteArchive = async () => {
      setActionBusy(true);
      try {
        const res = await fetch('/api/drive/backup-site', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            parentId: currentFolderId,
            fileName: archiveName,
            existingFileId: existing?.id,
          }),
        });

        if (res.status === 401) {
          handleUnauthorized();
          return;
        }

        const json = (await res.json()) as {
          fileCount?: number;
          archiveSizeBytes?: number;
          error?: string;
        };

        if (!res.ok) {
          setErrorMsg(
            json.error || 'Échec de sauvegarde du site sur Google Drive.'
          );
          return;
        }

        const sizeMb = json.archiveSizeBytes
          ? ` (${(json.archiveSizeBytes / (1024 * 1024)).toFixed(2)} Mo)`
          : '';
        setSuccessMsg(
          `Archive complète du site « ${archiveName} »${sizeMb} enregistrée sur votre Google Drive (${json.fileCount || 0} fichiers).`
        );
        await fetchDriveFiles();
      } catch {
        setErrorMsg('Erreur réseau lors de la sauvegarde du site sur Drive.');
      } finally {
        setActionBusy(false);
      }
    };

    if (existing) {
      setPendingConfirm({
        title: 'Mettre à jour l’archive du site existante ?',
        description: `L’archive « ${existing.name} » existe déjà dans ce dossier Google Drive. Confirmez-vous son remplacement par la version actuelle du site ?`,
        items: [existing.name],
        confirmLabel: 'Remplacer l’archive',
        variant: 'primary',
        execute: executeSiteArchive,
      });
    } else {
      await executeSiteArchive();
    }
  };

  const handleDownloadFile = async (file: DriveFileItem) => {
    if (!token) return;
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/drive/files/${encodeURIComponent(file.id)}?mode=download`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        setErrorMsg(`Impossible de télécharger « ${file.name} ».`);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setErrorMsg('Erreur lors du téléchargement.');
    }
  };

  const handleRestoreJsonFile = (file: DriveFileItem) => {
    if (!token || !onRestoreClubData) return;
    setPendingConfirm({
      title: 'Restaurer la configuration du club ?',
      description: `Vous êtes sur le point de charger les données de « ${file.name} » dans l’éditeur Victory Academy (remplace l’état non enregistré en cours).`,
      items: [file.name],
      confirmLabel: 'Charger dans l’éditeur',
      variant: 'primary',
      execute: async () => {
        setActionBusy(true);
        setErrorMsg(null);
        try {
          const res = await fetch(
            `/api/drive/files/${encodeURIComponent(file.id)}?mode=raw`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          if (res.status === 401) {
            handleUnauthorized();
            return;
          }
          if (!res.ok) {
            setErrorMsg('Impossible de lire ce fichier JSON.');
            return;
          }
          const parsed = (await res.json()) as ClubData;
          if (!parsed.clubInfo || !Array.isArray(parsed.pricingPlans)) {
            setErrorMsg(
              'Ce fichier JSON ne correspond pas à une sauvegarde Victory Academy valide.'
            );
            return;
          }
          onRestoreClubData(parsed);
          setSuccessMsg(
            `Sauvegarde « ${file.name} » chargée. Cliquez sur « Enregistrer » en haut de l’administration pour publier.`
          );
        } catch {
          setErrorMsg('Format JSON invalide ou erreur de lecture.');
        } finally {
          setActionBusy(false);
        }
      },
    });
  };

  const requestRenameConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !renameTarget) return;
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === renameTarget.name) {
      setRenameTarget(null);
      return;
    }
    const target = renameTarget;
    setRenameTarget(null);
    setPendingConfirm({
      title: 'Confirmer le renommage dans Google Drive ?',
      description: `Voulez-vous renommer « ${target.name} » en « ${trimmed} » ?`,
      items: [`${target.name} → ${trimmed}`],
      confirmLabel: 'Renommer',
      variant: 'primary',
      execute: async () => {
        setActionBusy(true);
        setErrorMsg(null);
        try {
          const res = await fetch(
            `/api/drive/files/${encodeURIComponent(target.id)}`,
            {
              method: 'PATCH',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ name: trimmed }),
            }
          );
          if (res.status === 401) {
            handleUnauthorized();
            return;
          }
          const json = (await res.json()) as { error?: string };
          if (!res.ok) {
            setErrorMsg(json.error || 'Échec du renommage.');
            return;
          }
          setSuccessMsg(`Fichier renommé en « ${trimmed} ».`);
          await fetchDriveFiles();
        } catch {
          setErrorMsg('Erreur réseau lors du renommage.');
        } finally {
          setActionBusy(false);
        }
      },
    });
  };

  const requestToggleStar = (file: DriveFileItem) => {
    if (!token) return;
    const nextStarred = !file.starred;
    setPendingConfirm({
      title: nextStarred
        ? 'Ajouter aux favoris Google Drive ?'
        : 'Retirer des favoris Google Drive ?',
      description: nextStarred
        ? `Confirmez-vous l’ajout de « ${file.name} » à vos favoris Google Drive ?`
        : `Confirmez-vous le retrait de « ${file.name} » de vos favoris Google Drive ?`,
      items: [file.name],
      confirmLabel: nextStarred ? 'Ajouter aux favoris' : 'Retirer des favoris',
      variant: 'primary',
      execute: async () => {
        setActionBusy(true);
        setErrorMsg(null);
        try {
          const res = await fetch(
            `/api/drive/files/${encodeURIComponent(file.id)}`,
            {
              method: 'PATCH',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ starred: nextStarred }),
            }
          );
          if (res.status === 401) {
            handleUnauthorized();
            return;
          }
          if (!res.ok) {
            setErrorMsg('Impossible de modifier le statut favori.');
            return;
          }
          setSuccessMsg(
            nextStarred
              ? `« ${file.name} » ajouté aux favoris.`
              : `« ${file.name} » retiré des favoris.`
          );
          await fetchDriveFiles();
        } catch {
          setErrorMsg('Erreur lors de la mise à jour.');
        } finally {
          setActionBusy(false);
        }
      },
    });
  };

  const requestTrashOrRestore = (file: DriveFileItem, trashed: boolean) => {
    if (!token) return;
    setPendingConfirm({
      title: trashed
        ? 'Placer ce fichier dans la corbeille ?'
        : 'Restaurer ce fichier depuis la corbeille ?',
      description: trashed
        ? `« ${file.name} » sera déplacé vers la corbeille de votre Google Drive.`
        : `« ${file.name} » sera restauré dans votre Google Drive.`,
      items: [file.name],
      confirmLabel: trashed ? 'Mettre à la corbeille' : 'Restaurer',
      variant: trashed ? 'danger' : 'primary',
      execute: async () => {
        setActionBusy(true);
        setErrorMsg(null);
        try {
          const res = await fetch(
            `/api/drive/files/${encodeURIComponent(file.id)}`,
            {
              method: 'PATCH',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ trashed }),
            }
          );
          if (res.status === 401) {
            handleUnauthorized();
            return;
          }
          if (!res.ok) {
            setErrorMsg('Impossible de mettre à jour le fichier.');
            return;
          }
          setSuccessMsg(
            trashed
              ? `« ${file.name} » déplacé dans la corbeille.`
              : `« ${file.name} » restauré.`
          );
          await fetchDriveFiles();
        } catch {
          setErrorMsg('Erreur réseau.');
        } finally {
          setActionBusy(false);
        }
      },
    });
  };

  const requestPermanentDelete = (targets: DriveFileItem[]) => {
    if (!token || targets.length === 0) return;
    setPendingConfirm({
      title:
        targets.length === 1
          ? 'Supprimer définitivement ce fichier ?'
          : `Supprimer définitivement ${targets.length} fichiers ?`,
      description: `Cette action supprimera définitivement ${targets.length} élément(s) de votre Google Drive sans possibilité de récupération.`,
      items: targets.map((t) => t.name),
      confirmLabel:
        targets.length === 1
          ? 'Supprimer définitivement'
          : `Supprimer (${targets.length})`,
      variant: 'danger',
      execute: async () => {
        setActionBusy(true);
        setErrorMsg(null);
        try {
          for (const target of targets) {
            const res = await fetch(
              `/api/drive/files/${encodeURIComponent(target.id)}`,
              {
                method: 'DELETE',
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            if (res.status === 401) {
              handleUnauthorized();
              return;
            }
            if (!res.ok) {
              const json = (await res.json().catch(() => ({}))) as {
                error?: string;
              };
              setErrorMsg(
                json.error || `Échec de suppression pour « ${target.name} ».`
              );
              return;
            }
          }
          setSuccessMsg(
            `${targets.length} élément(s) supprimé(s) définitivement.`
          );
          setSelectedIds([]);
          await fetchDriveFiles();
        } catch {
          setErrorMsg('Erreur réseau lors de la suppression.');
        } finally {
          setActionBusy(false);
        }
      },
    });
  };

  const requestBulkTrash = (targets: DriveFileItem[]) => {
    if (!token || targets.length === 0) return;
    setPendingConfirm({
      title: `Mettre ${targets.length} élément(s) à la corbeille ?`,
      description: `Les ${targets.length} élément(s) sélectionné(s) seront déplacés dans la corbeille de votre Google Drive.`,
      items: targets.map((t) => t.name),
      confirmLabel: `Mettre à la corbeille (${targets.length})`,
      variant: 'danger',
      execute: async () => {
        setActionBusy(true);
        setErrorMsg(null);
        try {
          for (const target of targets) {
            const res = await fetch(
              `/api/drive/files/${encodeURIComponent(target.id)}`,
              {
                method: 'PATCH',
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ trashed: true }),
              }
            );
            if (res.status === 401) {
              handleUnauthorized();
              return;
            }
          }
          setSuccessMsg(`${targets.length} élément(s) mis à la corbeille.`);
          setSelectedIds([]);
          await fetchDriveFiles();
        } catch {
          setErrorMsg('Erreur réseau lors de la mise à la corbeille.');
        } finally {
          setActionBusy(false);
        }
      },
    });
  };

  const handleOpenFolder = (folder: DriveFileItem) => {
    setActiveFilter('all');
    setSearchInput('');
    setSearchQuery('');
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleCopyLink = async (file: DriveFileItem) => {
    const link = file.webViewLink || file.webContentLink;
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(file.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setErrorMsg('Impossible de copier le lien dans le presse-papiers.');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedFiles = files.filter((f) => selectedIds.includes(f.id));

  if (isCheckingAuth) {
    return (
      <div className="bg-[#151518] border border-white/10 rounded-xl p-12 flex flex-col items-center justify-center text-center min-h-[360px]">
        <Loader2 className="w-8 h-8 text-[#b38849] animate-spin mb-4" />
        <p className="text-sm text-white/75">
          Vérification de la connexion Google Drive...
        </p>
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div className="bg-[#151518] border border-white/10 rounded-xl p-8 sm:p-12">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-xl bg-[#0A0A0B] border border-[#b38849]/40 flex items-center justify-center">
            <HardDrive className="w-7 h-7 text-[#b38849]" />
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b38849]">
              Espace Google Workspace · Victory Academy
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
              Connecter votre Google Drive
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              L’accès à Google Drive débloque la gestion de vos fichiers et médias du club avec votre autorisation explicite :
            </p>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-xs sm:text-sm text-white/80 bg-[#0A0A0B] border border-white/10 rounded-xl p-5">
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
              <span>Parcourir, rechercher et filtrer vos dossiers et documents Drive</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
              <span>Téléverser des photos, plannings PDF et fichiers du club</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
              <span>Sauvegarder et restaurer la configuration Victory Academy en JSON</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#b38849] shrink-0 mt-0.5" />
              <span>Consulter l’activité récente et gérer la corbeille avec confirmation</span>
            </li>
          </ul>

          {authNotice && (
            <div
              role="alert"
              className="text-xs sm:text-sm text-[#FF8A70] bg-[#E1431E]/15 border border-[#E1431E]/40 rounded-lg px-4 py-3 text-left"
            >
              {authNotice}
            </div>
          )}

          <div className="pt-2 flex flex-col items-center gap-3">
            <GoogleSignInButton onClick={handleLogin} isSigningIn={isLoggingIn} />
            <p className="text-xs text-white/45">
              Aucune donnée n’est chargée sans votre connexion Google autorisée.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Connected Header */}
      <div className="bg-[#151518] border border-white/10 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#0A0A0B] border border-[#b38849]/40 flex items-center justify-center shrink-0">
            <HardDrive className="w-5 h-5 text-[#b38849]" />
          </div>
          <div>
            {!compactHeader && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b38849]">
                Google Drive connecté
              </p>
            )}
            <p className="text-sm font-semibold text-white">
              {user?.displayName || 'Compte Google'}{' '}
              {user?.email ? (
                <span className="text-white/55 font-normal">
                  · {user.email}
                </span>
              ) : null}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              activeFilter === 'activity'
                ? void fetchDriveActivity()
                : void fetchDriveFiles()
            }
            disabled={loading || actionBusy}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0A0A0B] hover:bg-white/10 border border-white/15 rounded-md text-white transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>

          <button
            type="button"
            onClick={handleSaveClubBackupToDrive}
            disabled={actionBusy}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#0A0A0B] hover:bg-white/10 border border-[#b38849]/60 disabled:opacity-60 text-white rounded-md transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-[#b38849]" />
            <span>Sauvegarder données (.json)</span>
          </button>

          <button
            type="button"
            onClick={handleBackupFullSiteToDrive}
            disabled={actionBusy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] disabled:opacity-60 text-white rounded-md transition-colors"
          >
            <CloudUpload className="w-3.5 h-3.5" />
            <span>
              {actionBusy ? 'Sauvegarde...' : 'Sauvegarder le site complet'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-white/20 hover:border-white/40 text-white/80 hover:text-white rounded-md transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnecter</span>
          </button>
        </div>
      </div>

      {/* Status Alerts */}
      {successMsg && (
        <div className="flex items-center justify-between gap-3 bg-[#151518] border border-[#b38849]/60 text-[#b38849] px-4 py-3 rounded-lg text-sm">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-white/50 hover:text-white"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 bg-[#E1431E]/15 border border-[#E1431E]/50 text-[#FF8A70] px-4 py-3 rounded-lg text-sm"
        >
          <span>{errorMsg}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                activeFilter === 'activity'
                  ? void fetchDriveActivity()
                  : void fetchDriveFiles()
              }
              className="px-3 py-1 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded"
            >
              Réessayer
            </button>
            <button
              type="button"
              onClick={handleLogin}
              className="px-3 py-1 text-xs font-semibold bg-[#b38849] text-[#0A0A0B] rounded"
            >
              Reconnexion
            </button>
          </div>
        </div>
      )}

      {/* Navigation Tabs + Toolbar */}
      <div className="bg-[#151518] border border-white/10 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Mon Drive' },
                { id: 'images', label: 'Images' },
                { id: 'docs', label: 'Documents & JSON' },
                { id: 'starred', label: 'Favoris' },
                { id: 'trashed', label: 'Corbeille' },
                { id: 'activity', label: 'Activité récente' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveFilter(tab.id);
                  if (tab.id !== 'all') {
                    setBreadcrumbs([{ id: 'root', name: 'Mon Drive' }]);
                  }
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeFilter === tab.id
                    ? 'bg-[#b38849] text-[#0A0A0B]'
                    : 'bg-[#0A0A0B] text-white/75 hover:text-white border border-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeFilter !== 'activity' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-white/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Rechercher dans Drive..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-[#0A0A0B] border border-white/15 focus:border-[#b38849] rounded-md text-white placeholder:text-white/40 outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setNewFolderOpen((v) => !v)}
                disabled={actionBusy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#0A0A0B] hover:bg-white/10 border border-white/15 rounded-md text-white transition-colors"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#b38849]" />
                <span>Nouveau dossier</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={actionBusy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] disabled:opacity-60 text-[#0A0A0B] rounded-md transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Importer un fichier</span>
              </button>
            </div>
          )}
        </div>

        {/* Inline New Folder Form */}
        {newFolderOpen && (
          <form
            onSubmit={handleCreateFolder}
            className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10"
          >
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Nom du nouveau dossier (ex : Victory Academy Médias)"
              className="flex-1 min-w-[220px] px-3 py-2 text-xs bg-[#0A0A0B] border border-white/20 focus:border-[#b38849] rounded-md text-white outline-none"
              autoFocus
            />
            <button
              type="submit"
              disabled={actionBusy || !newFolderName.trim()}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] disabled:opacity-50 text-[#0A0A0B] rounded-md"
            >
              Créer
            </button>
            <button
              type="button"
              onClick={() => {
                setNewFolderOpen(false);
                setNewFolderName('');
              }}
              className="px-3 py-2 text-xs text-white/70 hover:text-white"
            >
              Annuler
            </button>
          </form>
        )}

        {/* Breadcrumb & Bulk Actions */}
        {activeFilter !== 'activity' && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <nav aria-label="Chemin Drive" className="flex flex-wrap items-center gap-1 text-xs">
              {activeFilter === 'all' && !searchQuery ? (
                breadcrumbs.map((crumb, idx) => (
                  <span key={crumb.id} className="inline-flex items-center gap-1">
                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-white/40" />}
                    <button
                      type="button"
                      onClick={() =>
                        setBreadcrumbs((prev) => prev.slice(0, idx + 1))
                      }
                      className={`px-2 py-1 rounded ${
                        idx === breadcrumbs.length - 1
                          ? 'text-[#b38849] font-semibold'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {crumb.name}
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-white/65 px-1">
                  {searchQuery
                    ? `Résultats pour « ${searchQuery} »`
                    : `Vue filtrée · ${files.length} élément(s)`}
                </span>
              )}
            </nav>

            {selectedFiles.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-white/70">
                  {selectedFiles.length} sélectionné(s)
                </span>
                {activeFilter !== 'trashed' && (
                  <button
                    type="button"
                    onClick={() => requestBulkTrash(selectedFiles)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#E1431E]/20 hover:bg-[#E1431E]/30 border border-[#E1431E]/40 text-[#FF8A70] rounded-md"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Corbeille</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => requestPermanentDelete(selectedFiles)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-[#E1431E] hover:bg-[#C63614] text-white rounded-md"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer définitivement</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {activeFilter === 'activity' ? (
        <div className="bg-[#151518] border border-white/10 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-14 bg-[#0A0A0B] border border-white/5 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Activity className="w-8 h-8 text-white/35 mx-auto" />
              <p className="text-sm font-semibold text-white">
                Aucune activité récente trouvée
              </p>
              <p className="text-xs text-white/55">
                Les créations, modifications et partages effectués sur votre Drive apparaîtront ici.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {activities.map((act, idx) => {
                const targetTitle =
                  act.targets?.[0]?.driveItem?.title || 'Élément Google Drive';
                const actionName = describeActivityAction(
                  act.primaryActionDetail
                );
                return (
                  <li
                    key={`${act.timestamp || 'act'}-${idx}`}
                    className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#0A0A0B]/50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Activity className="w-4 h-4 text-[#b38849] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {targetTitle}
                        </p>
                        <p className="text-xs text-white/60">
                          {actionName}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-white/50 tabular-nums shrink-0">
                      {formatDate(act.timestamp)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="bg-[#151518] border border-white/10 rounded-xl overflow-hidden">
          {loading && files.length === 0 ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-14 bg-[#0A0A0B] border border-white/5 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : files.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <Folder className="w-9 h-9 text-white/30 mx-auto" />
              <p className="text-sm font-semibold text-white">
                Aucun fichier trouvé dans cette vue Google Drive
              </p>
              <p className="text-xs text-white/55 max-w-md mx-auto">
                Créez un dossier, importez une image ou enregistrez une sauvegarde du site pour démarrer.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0A0A0B] text-[11px] font-semibold uppercase tracking-wider text-white/55">
                    <th className="py-3 pl-4 pr-2 w-10">
                      <input
                        type="checkbox"
                        aria-label="Tout sélectionner"
                        checked={
                          files.length > 0 && selectedIds.length === files.length
                        }
                        onChange={(e) =>
                          setSelectedIds(
                            e.target.checked ? files.map((f) => f.id) : []
                          )
                        }
                        className="w-4 h-4 accent-[#b38849] rounded"
                      />
                    </th>
                    <th className="py-3 px-3">Nom</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Type</th>
                    <th className="py-3 px-3 hidden md:table-cell">Taille</th>
                    <th className="py-3 px-3 hidden lg:table-cell">Modifié</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm">
                  {files.map((file) => {
                    const isFolder =
                      file.mimeType === 'application/vnd.google-apps.folder';
                    const isJson =
                      file.mimeType === 'application/json' ||
                      file.name.toLowerCase().endsWith('.json');
                    const checked = selectedIds.includes(file.id);

                    return (
                      <tr
                        key={file.id}
                        className="hover:bg-[#0A0A0B]/60 transition-colors"
                      >
                        <td className="py-3 pl-4 pr-2">
                          <input
                            type="checkbox"
                            aria-label={`Sélectionner ${file.name}`}
                            checked={checked}
                            onChange={() => toggleSelect(file.id)}
                            className="w-4 h-4 accent-[#b38849] rounded"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <DriveFileIcon mimeType={file.mimeType} />
                            <div className="min-w-0">
                              {isFolder ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenFolder(file)}
                                  className="font-medium text-white hover:text-[#b38849] text-left truncate block max-w-[220px] sm:max-w-[340px]"
                                >
                                  {file.name}
                                </button>
                              ) : (
                                <span className="font-medium text-white truncate block max-w-[220px] sm:max-w-[340px]">
                                  {file.name}
                                </span>
                              )}
                              {isJson && onRestoreClubData && !file.trashed && (
                                <button
                                  type="button"
                                  onClick={() => handleRestoreJsonFile(file)}
                                  className="mt-1 text-[11px] font-semibold text-[#b38849] hover:underline"
                                >
                                  Charger cette sauvegarde dans l’éditeur
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs text-white/65 hidden sm:table-cell">
                          {getFileTypeLabel(file.mimeType)}
                        </td>
                        <td className="py-3 px-3 text-xs text-white/65 tabular-nums hidden md:table-cell">
                          {isFolder ? '—' : formatFileSize(file.size)}
                        </td>
                        <td className="py-3 px-3 text-xs text-white/55 tabular-nums hidden lg:table-cell">
                          {formatDate(file.modifiedTime)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1">
                            {!file.trashed && (
                              <button
                                type="button"
                                onClick={() => requestToggleStar(file)}
                                title={
                                  file.starred
                                    ? 'Retirer des favoris'
                                    : 'Ajouter aux favoris'
                                }
                                className={`p-1.5 rounded hover:bg-white/10 ${
                                  file.starred
                                    ? 'text-[#b38849]'
                                    : 'text-white/50 hover:text-white'
                                }`}
                              >
                                <Star
                                  className="w-4 h-4"
                                  fill={file.starred ? 'currentColor' : 'none'}
                                />
                              </button>
                            )}

                            {!isFolder && !file.trashed && (
                              <button
                                type="button"
                                onClick={() => handleDownloadFile(file)}
                                title="Télécharger"
                                className="p-1.5 rounded text-white/60 hover:text-white hover:bg-white/10"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            )}

                            {file.webViewLink && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleCopyLink(file)}
                                  title="Copier le lien Google Drive"
                                  className="p-1.5 rounded text-white/60 hover:text-white hover:bg-white/10"
                                >
                                  {copiedId === file.id ? (
                                    <Check className="w-4 h-4 text-[#b38849]" />
                                  ) : (
                                    <Copy className="w-4 h-4" />
                                  )}
                                </button>
                                <a
                                  href={file.webViewLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Ouvrir dans Google Drive"
                                  className="p-1.5 rounded text-white/60 hover:text-white hover:bg-white/10"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              </>
                            )}

                            {!file.trashed ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenameTarget(file);
                                    setRenameValue(file.name);
                                  }}
                                  title="Renommer"
                                  className="p-1.5 rounded text-white/60 hover:text-white hover:bg-white/10"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestTrashOrRestore(file, true)
                                  }
                                  title="Mettre à la corbeille"
                                  className="p-1.5 rounded text-white/55 hover:text-[#FF8A70] hover:bg-[#E1431E]/15"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestTrashOrRestore(file, false)
                                  }
                                  title="Restaurer"
                                  className="p-1.5 rounded text-[#b38849] hover:bg-[#b38849]/15"
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestPermanentDelete([file])
                                  }
                                  title="Supprimer définitivement"
                                  className="p-1.5 rounded text-[#FF8A70] hover:bg-[#E1431E]/25"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {nextPageToken && (
            <div className="p-4 border-t border-white/10 flex justify-center">
              <button
                type="button"
                onClick={() => void fetchDriveFiles(nextPageToken, true)}
                disabled={loading}
                className="px-4 py-2 text-xs font-semibold bg-[#0A0A0B] hover:bg-white/10 border border-white/15 rounded-md text-white"
              >
                {loading ? 'Chargement...' : 'Charger plus de fichiers'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Rename Input Modal */}
      {renameTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={requestRenameConfirm}
            className="w-full max-w-md bg-[#151518] border border-white/15 rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-2xl font-bold uppercase text-white">
              Renommer l’élément
            </h3>
            <div>
              <label
                htmlFor="drive-rename-input"
                className="block text-xs text-white/70 mb-1.5"
              >
                Nouveau nom pour « {renameTarget.name} »
              </label>
              <input
                id="drive-rename-input"
                type="text"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#0A0A0B] border border-white/20 focus:border-[#b38849] rounded-md text-white outline-none"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-white/75 hover:text-white border border-white/15 rounded-md"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={!renameValue.trim()}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B] rounded-md"
              >
                Continuer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mandatory User Confirmation Modal for Destructive / Mutating Operations */}
      {pendingConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#151518] border border-white/15 rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  pendingConfirm.variant === 'danger'
                    ? 'bg-[#E1431E]/20 text-[#FF8A70]'
                    : 'bg-[#b38849]/20 text-[#b38849]'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  {pendingConfirm.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/75 mt-1 leading-relaxed">
                  {pendingConfirm.description}
                </p>
              </div>
            </div>

            {pendingConfirm.items && pendingConfirm.items.length > 0 && (
              <ul className="max-h-36 overflow-y-auto bg-[#0A0A0B] border border-white/10 rounded-lg p-3 space-y-1 text-xs text-white/80">
                {pendingConfirm.items.map((item, idx) => (
                  <li key={`${item}-${idx}`} className="truncate">
                    • {item}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => setPendingConfirm(null)}
                className="px-4 py-2.5 text-xs font-semibold text-white/80 hover:text-white border border-white/15 rounded-md"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={async () => {
                  const fn = pendingConfirm.execute;
                  setPendingConfirm(null);
                  await fn();
                }}
                className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-md transition-colors ${
                  pendingConfirm.variant === 'danger'
                    ? 'bg-[#E1431E] hover:bg-[#C63614] text-white'
                    : 'bg-[#b38849] hover:bg-[#9c743b] text-[#0A0A0B]'
                }`}
              >
                {pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
