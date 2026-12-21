import { NextRequest, NextResponse } from 'next/server';

const DRIVE_ACTIVITY_URL =
  'https://driveactivity.googleapis.com/v2/activity:query';

function getBearerToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

export async function GET(req: NextRequest) {
  const token = getBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const res = await fetch(DRIVE_ACTIVITY_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pageSize: 20,
      }),
      cache: 'no-store',
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            "Impossible de charger l'activité Google Drive.",
        },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Drive activity error:', err);
    return NextResponse.json(
      { error: "Erreur réseau lors du chargement de l'activité." },
      { status: 500 }
    );
  }
}
