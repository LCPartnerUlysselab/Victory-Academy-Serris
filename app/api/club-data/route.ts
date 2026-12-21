import { NextRequest, NextResponse } from 'next/server';
import { getClubData, saveClubData } from '@/lib/club-store';
import { DEFAULT_CLUB_DATA } from '@/lib/default-club-data';
import type { ClubData } from '@/lib/club-types';

const EXPECTED_PASSCODE = process.env.ADMIN_PASSCODE || 'VICTORY2026';

export async function GET() {
  try {
    const data = await getClubData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(DEFAULT_CLUB_DATA);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const passcode = req.headers.get('x-admin-passcode') || '';
    if (passcode !== EXPECTED_PASSCODE) {
      return NextResponse.json(
        { error: 'Code d’accès administrateur invalide.' },
        { status: 401 }
      );
    }

    const body = (await req.json()) as {
      action?: 'reset';
      data?: ClubData;
    };

    if (body.action === 'reset') {
      const saved = await saveClubData(DEFAULT_CLUB_DATA);
      return NextResponse.json(saved);
    }

    if (!body.data || !body.data.clubInfo || !Array.isArray(body.data.disciplines)) {
      return NextResponse.json(
        { error: 'Structure de données invalide.' },
        { status: 400 }
      );
    }

    const saved = await saveClubData(body.data);
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json(
      { error: 'Impossible d’enregistrer les modifications.' },
      { status: 500 }
    );
  }
}
