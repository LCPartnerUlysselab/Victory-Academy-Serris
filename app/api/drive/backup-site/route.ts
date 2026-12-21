import fs from 'fs/promises';
import path from 'path';
import { gzipSync } from 'zlib';
import { NextRequest, NextResponse } from 'next/server';

const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';
const FILE_FIELDS =
  'id,name,mimeType,size,modifiedTime,createdTime,webViewLink,webContentLink,parents';

const EXCLUDED_TOP_LEVEL = new Set([
  'node_modules',
  '.next',
  '.git',
  '.aistudio',
  'bun.lock',
]);

const EXCLUDED_PREFIXES = ['.env'];

function getBearerToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

interface TarEntry {
  relPath: string;
  content: Buffer;
  mtimeSec: number;
}

async function collectFiles(
  rootDir: string,
  currentDir: string,
  entries: TarEntry[]
): Promise<void> {
  const dirItems = await fs.readdir(currentDir, { withFileTypes: true });
  for (const item of dirItems) {
    const fullPath = path.join(currentDir, item.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
    const topSegment = relPath.split('/')[0];

    if (EXCLUDED_TOP_LEVEL.has(topSegment)) continue;
    if (EXCLUDED_PREFIXES.some((prefix) => item.name.startsWith(prefix))) {
      continue;
    }

    if (item.isDirectory()) {
      await collectFiles(rootDir, fullPath, entries);
    } else if (item.isFile()) {
      const [content, stat] = await Promise.all([
        fs.readFile(fullPath),
        fs.stat(fullPath),
      ]);
      entries.push({
        relPath,
        content,
        mtimeSec: Math.floor(stat.mtimeMs / 1000),
      });
    }
  }
}

function splitTarPath(relPath: string): { name: string; prefix: string } {
  const clean = `victory-academy/${relPath}`;
  if (Buffer.byteLength(clean, 'utf-8') <= 100) {
    return { name: clean, prefix: '' };
  }
  const parts = clean.split('/');
  let prefix = '';
  let name = clean;
  for (let i = 1; i < parts.length; i++) {
    const candPrefix = parts.slice(0, i).join('/');
    const candName = parts.slice(i).join('/');
    if (
      Buffer.byteLength(candPrefix, 'utf-8') <= 155 &&
      Buffer.byteLength(candName, 'utf-8') <= 100
    ) {
      prefix = candPrefix;
      name = candName;
    }
  }
  return {
    name: name.slice(0, 100),
    prefix: prefix.slice(0, 155),
  };
}

function buildTarHeader(entry: TarEntry): Buffer {
  const header = Buffer.alloc(512, 0);
  const { name, prefix } = splitTarPath(entry.relPath);

  header.write(name, 0, 100, 'utf-8');
  header.write('0000644\0', 100, 8, 'ascii');
  header.write('0000000\0', 108, 8, 'ascii');
  header.write('0000000\0', 116, 8, 'ascii');
  header.write(
    `${entry.content.length.toString(8).padStart(11, '0')}\0`,
    124,
    12,
    'ascii'
  );
  header.write(
    `${entry.mtimeSec.toString(8).padStart(11, '0')}\0`,
    136,
    12,
    'ascii'
  );
  header.write('        ', 148, 8, 'ascii');
  header.write('0', 156, 1, 'ascii');
  header.write('ustar\0', 257, 6, 'ascii');
  header.write('00', 263, 2, 'ascii');
  if (prefix) {
    header.write(prefix, 345, 155, 'utf-8');
  }

  let checksum = 0;
  for (let i = 0; i < 512; i++) {
    checksum += header[i];
  }
  header.write(`${checksum.toString(8).padStart(6, '0')}\0 `, 148, 8, 'ascii');
  return header;
}

function buildTarGz(entries: TarEntry[]): Buffer {
  const chunks: Buffer[] = [];
  for (const entry of entries) {
    chunks.push(buildTarHeader(entry));
    chunks.push(entry.content);
    const remainder = entry.content.length % 512;
    if (remainder !== 0) {
      chunks.push(Buffer.alloc(512 - remainder, 0));
    }
  }
  chunks.push(Buffer.alloc(1024, 0));
  return gzipSync(Buffer.concat(chunks), { level: 1 });
}

const RESUMABLE_CHUNK_SIZE = 8 * 1024 * 1024; // 8 MB (multiple of 256 KB)

async function uploadViaResumable(options: {
  token: string;
  archiveBuffer: Buffer;
  archiveName: string;
  parentId?: string;
  existingFileId?: string;
}): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const { token, archiveBuffer, archiveName, parentId, existingFileId } = options;

  const initUrl = existingFileId
    ? `${DRIVE_UPLOAD_URL}/${encodeURIComponent(
        existingFileId
      )}?uploadType=resumable&fields=${encodeURIComponent(
        FILE_FIELDS
      )}&supportsAllDrives=true`
    : `${DRIVE_UPLOAD_URL}?uploadType=resumable&fields=${encodeURIComponent(
        FILE_FIELDS
      )}&supportsAllDrives=true`;

  const metadata: Record<string, unknown> = existingFileId
    ? { name: archiveName }
    : {
        name: archiveName,
        mimeType: 'application/gzip',
        ...(parentId && parentId !== 'root' ? { parents: [parentId] } : {}),
      };

  const initRes = await fetch(initUrl, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': 'application/gzip',
      'X-Upload-Content-Length': String(archiveBuffer.length),
    },
    body: JSON.stringify(metadata),
  });

  if (!initRes.ok) {
    const errJson = (await initRes.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    return { ok: false, status: initRes.status, data: errJson };
  }

  const sessionUri = initRes.headers.get('location');
  if (!sessionUri) {
    return {
      ok: false,
      status: 502,
      data: {
        error: {
          message: 'URL de session Google Drive introuvable.',
        },
      },
    };
  }

  const totalSize = archiveBuffer.length;
  let offset = 0;

  while (offset < totalSize) {
    const end = Math.min(offset + RESUMABLE_CHUNK_SIZE, totalSize);
    const chunk = archiveBuffer.subarray(offset, end);

    const chunkRes = await fetch(sessionUri, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/gzip',
        'Content-Length': String(chunk.length),
        'Content-Range': `bytes ${offset}-${end - 1}/${totalSize}`,
      },
      body: new Uint8Array(chunk),
    });

    if (chunkRes.status === 308) {
      const rangeHeader = chunkRes.headers.get('range');
      if (rangeHeader) {
        const match = /bytes=0-(\d+)/.exec(rangeHeader);
        offset = match ? Number(match[1]) + 1 : end;
      } else {
        offset = end;
      }
      continue;
    }

    const finalJson = (await chunkRes.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    return { ok: chunkRes.ok, status: chunkRes.status, data: finalJson };
  }

  return {
    ok: false,
    status: 500,
    data: {
      error: {
        message: 'Le téléversement vers Google Drive ne s’est pas terminé.',
      },
    },
  };
}

export async function POST(req: NextRequest) {
  const token = getBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      parentId?: string;
      existingFileId?: string;
      fileName?: string;
    };

    const archiveName =
      body.fileName?.trim() ||
      `victory-academy-site-${new Date().toISOString().slice(0, 10)}.tar.gz`;

    const entries: TarEntry[] = [];
    await collectFiles(process.cwd(), process.cwd(), entries);
    const archiveBuffer = buildTarGz(entries);

    const result = await uploadViaResumable({
      token,
      archiveBuffer,
      archiveName,
      parentId: body.parentId,
      existingFileId: body.existingFileId,
    });

    if (!result.ok) {
      const apiErr = result.data?.error as { message?: string } | undefined;
      return NextResponse.json(
        {
          error:
            apiErr?.message ||
            (body.existingFileId
              ? 'Échec de mise à jour de l’archive sur Drive.'
              : 'Échec de sauvegarde du site sur Google Drive.'),
        },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        file: result.data,
        fileCount: entries.length,
        archiveSizeBytes: archiveBuffer.length,
      },
      { status: body.existingFileId ? 200 : 201 }
    );
  } catch (err) {
    console.error('Drive site backup error:', err);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la création de la sauvegarde.' },
      { status: 500 }
    );
  }
}
