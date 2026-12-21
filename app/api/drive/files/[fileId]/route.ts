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

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const token = getBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const { fileId } = await context.params;
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get('mode') || 'meta';

    const metaRes = await fetch(
      `${DRIVE_FILES_URL}/${encodeURIComponent(
        fileId
      )}?fields=${encodeURIComponent(FILE_FIELDS)}&supportsAllDrives=true`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      }
    );

    if (!metaRes.ok) {
      const errData = await metaRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData?.error?.message || 'Fichier introuvable' },
        { status: metaRes.status }
      );
    }

    const meta = (await metaRes.json()) as {
      id: string;
      name: string;
      mimeType: string;
    };

    if (mode === 'meta') {
      return NextResponse.json(meta);
    }

    const isGoogleDoc = meta.mimeType.startsWith('application/vnd.google-apps.');
    let downloadUrl = `${DRIVE_FILES_URL}/${encodeURIComponent(
      fileId
    )}?alt=media&supportsAllDrives=true`;
    let outMimeType = meta.mimeType || 'application/octet-stream';
    let outName = meta.name;

    if (isGoogleDoc) {
      if (meta.mimeType === 'application/vnd.google-apps.spreadsheet') {
        outMimeType = 'text/csv';
        outName = `${meta.name}.csv`;
      } else if (meta.mimeType === 'application/vnd.google-apps.document') {
        outMimeType = 'text/plain';
        outName = `${meta.name}.txt`;
      } else {
        outMimeType = 'application/pdf';
        outName = `${meta.name}.pdf`;
      }
      downloadUrl = `${DRIVE_FILES_URL}/${encodeURIComponent(
        fileId
      )}/export?mimeType=${encodeURIComponent(outMimeType)}`;
    }

    const fileRes = await fetch(downloadUrl, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!fileRes.ok) {
      const errData = await fileRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData?.error?.message || 'Téléchargement impossible' },
        { status: fileRes.status }
      );
    }

    const arrayBuffer = await fileRes.arrayBuffer();
    const safeFilename = outName.replace(/["\r\n]/g, '_');

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': outMimeType,
        'Content-Disposition':
          mode === 'download'
            ? `attachment; filename="${safeFilename}"`
            : `inline; filename="${safeFilename}"`,
      },
    });
  } catch (err) {
    console.error('Drive get file error:', err);
    return NextResponse.json(
      { error: 'Erreur lors de la lecture du fichier.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const token = getBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const { fileId } = await context.params;
    const body = (await req.json()) as {
      name?: string;
      starred?: boolean;
      trashed?: boolean;
      jsonContent?: unknown;
    };

    if (body.jsonContent !== undefined) {
      const mediaRes = await fetch(
        `${DRIVE_UPLOAD_URL}/${encodeURIComponent(
          fileId
        )}?uploadType=media&fields=${encodeURIComponent(
          FILE_FIELDS
        )}&supportsAllDrives=true`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body.jsonContent, null, 2),
        }
      );

      const mediaData = await mediaRes.json();
      if (!mediaRes.ok) {
        return NextResponse.json(
          { error: mediaData?.error?.message || 'Échec de mise à jour du fichier.' },
          { status: mediaRes.status }
        );
      }
      return NextResponse.json(mediaData);
    }

    const patchPayload: Record<string, unknown> = {};
    if (typeof body.name === 'string' && body.name.trim()) {
      patchPayload.name = body.name.trim();
    }
    if (typeof body.starred === 'boolean') {
      patchPayload.starred = body.starred;
    }
    if (typeof body.trashed === 'boolean') {
      patchPayload.trashed = body.trashed;
    }

    const res = await fetch(
      `${DRIVE_FILES_URL}/${encodeURIComponent(
        fileId
      )}?fields=${encodeURIComponent(FILE_FIELDS)}&supportsAllDrives=true`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(patchPayload),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Échec de modification.' },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Drive patch error:', err);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const token = getBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const { fileId } = await context.params;
    const res = await fetch(
      `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: data?.error?.message || 'Échec de suppression.' },
        { status: res.status }
      );
    }

    return NextResponse.json({ deleted: true, id: fileId });
  } catch (err) {
    console.error('Drive delete error:', err);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression.' },
      { status: 500 }
    );
  }
}
