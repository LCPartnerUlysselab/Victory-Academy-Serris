import { NextRequest, NextResponse } from 'next/server';

const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';
const FILE_FIELDS =
  'id,name,mimeType,size,modifiedTime,createdTime,webViewLink,webContentLink,iconLink,thumbnailLink,parents,starred,trashed,owners(displayName,emailAddress)';

function getBearerToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

function escapeDriveQueryValue(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function GET(req: NextRequest) {
  const token = getBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim() || '';
    const folderId = searchParams.get('folderId')?.trim() || '';
    const filter = searchParams.get('filter')?.trim() || 'all';
    const pageToken = searchParams.get('pageToken')?.trim() || '';
    const pageSize = searchParams.get('pageSize')?.trim() || '50';

    const conditions: string[] = [];

    if (filter === 'trashed') {
      conditions.push('trashed = true');
    } else {
      conditions.push('trashed = false');
    }

    if (filter === 'starred') {
      conditions.push('starred = true');
    } else if (filter === 'folders') {
      conditions.push("mimeType = 'application/vnd.google-apps.folder'");
    } else if (filter === 'images') {
      conditions.push("mimeType contains 'image/'");
    } else if (filter === 'docs') {
      conditions.push(
        "(mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'application/vnd.google-apps.presentation' or mimeType = 'application/pdf' or mimeType = 'application/json')"
      );
    }

    if (folderId && !search && filter === 'all') {
      conditions.push(`'${escapeDriveQueryValue(folderId)}' in parents`);
    }

    if (search) {
      conditions.push(`name contains '${escapeDriveQueryValue(search)}'`);
    }

    const params = new URLSearchParams({
      q: conditions.join(' and '),
      pageSize,
      orderBy: 'folder,modifiedTime desc',
      fields: `nextPageToken,files(${FILE_FIELDS})`,
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
    });

    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const res = await fetch(`${DRIVE_FILES_URL}?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Erreur Google Drive' },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Drive list error:', err);
    return NextResponse.json(
      { error: 'Impossible de contacter Google Drive.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const token = getBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file');
      const parentId = formData.get('parentId');
      const customName = formData.get('name');

      if (!file || !(file instanceof File)) {
        return NextResponse.json(
          { error: 'Aucun fichier fourni.' },
          { status: 400 }
        );
      }

      const fileName =
        typeof customName === 'string' && customName.trim()
          ? customName.trim()
          : file.name;
      const mimeType = file.type || 'application/octet-stream';

      const metadata: Record<string, unknown> = {
        name: fileName,
      };
      if (typeof parentId === 'string' && parentId.trim() && parentId !== 'root') {
        metadata.parents = [parentId.trim()];
      }

      const boundary = `victory_drive_${Date.now()}`;
      const metaPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
        metadata
      )}\r\n--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`;
      const endPart = `\r\n--${boundary}--`;

      const fileBytes = Buffer.from(await file.arrayBuffer());
      const bodyBuffer = Buffer.concat([
        Buffer.from(metaPart, 'utf-8'),
        fileBytes,
        Buffer.from(endPart, 'utf-8'),
      ]);

      const res = await fetch(
        `${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=${encodeURIComponent(
          FILE_FIELDS
        )}&supportsAllDrives=true`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': `multipart/related; boundary=${boundary}`,
          },
          body: bodyBuffer,
        }
      );

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.error?.message || 'Échec du téléversement.' },
          { status: res.status }
        );
      }
      return NextResponse.json(data, { status: 201 });
    }

    const body = (await req.json()) as {
      action?: 'createFolder' | 'saveJson';
      name?: string;
      parentId?: string;
      content?: unknown;
    };

    if (body.action === 'createFolder') {
      const folderName = body.name?.trim();
      if (!folderName) {
        return NextResponse.json(
          { error: 'Le nom du dossier est requis.' },
          { status: 400 }
        );
      }

      const metadata: Record<string, unknown> = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
      };
      if (body.parentId && body.parentId !== 'root') {
        metadata.parents = [body.parentId];
      }

      const res = await fetch(
        `${DRIVE_FILES_URL}?fields=${encodeURIComponent(FILE_FIELDS)}&supportsAllDrives=true`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(metadata),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.error?.message || 'Échec de création du dossier.' },
          { status: res.status }
        );
      }
      return NextResponse.json(data, { status: 201 });
    }

    if (body.action === 'saveJson') {
      const fileName = body.name?.trim() || 'victory-academy-backup.json';
      const jsonString = JSON.stringify(body.content ?? {}, null, 2);

      const metadata: Record<string, unknown> = {
        name: fileName,
        mimeType: 'application/json',
      };
      if (body.parentId && body.parentId !== 'root') {
        metadata.parents = [body.parentId];
      }

      const boundary = `victory_json_${Date.now()}`;
      const multipartBody = [
        `--${boundary}`,
        'Content-Type: application/json; charset=UTF-8',
        '',
        JSON.stringify(metadata),
        `--${boundary}`,
        'Content-Type: application/json',
        '',
        jsonString,
        `--${boundary}--`,
      ].join('\r\n');

      const res = await fetch(
        `${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=${encodeURIComponent(
          FILE_FIELDS
        )}&supportsAllDrives=true`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': `multipart/related; boundary=${boundary}`,
          },
          body: multipartBody,
        }
      );

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.error?.message || 'Échec de sauvegarde JSON.' },
          { status: res.status }
        );
      }
      return NextResponse.json(data, { status: 201 });
    }

    return NextResponse.json({ error: 'Action invalide.' }, { status: 400 });
  } catch (err) {
    console.error('Drive create/upload error:', err);
    return NextResponse.json(
      { error: 'Erreur lors de la création sur Google Drive.' },
      { status: 500 }
    );
  }
}
