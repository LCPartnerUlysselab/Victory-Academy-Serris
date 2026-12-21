import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const submissionLog = new Map<string, number[]>();

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

    const now = Date.now();
    const recent = (submissionLog.get(ip) ?? []).filter(
      (ts) => now - ts < 10 * 60 * 1000
    );
    if (recent.length >= 5) {
      return NextResponse.json(
        { error: 'Trop de messages envoyés. Merci de patienter quelques minutes.' },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      discipline?: string;
      message?: string;
      consent?: boolean;
      website?: string; // Honeypot field
    };

    // Anti-spam honeypot
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const name = (body.name ?? '').trim();
    const email = (body.email ?? '').trim();
    const phone = (body.phone ?? '').trim();
    const discipline = (body.discipline ?? 'Séance d’essai').trim();
    const message = (body.message ?? '').trim();

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: 'Veuillez renseigner votre nom complet.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Adresse e-mail invalide.' },
        { status: 400 }
      );
    }

    if (phone.length < 8 || phone.length > 25) {
      return NextResponse.json(
        { error: 'Veuillez renseigner un numéro de téléphone valide.' },
        { status: 400 }
      );
    }

    if (!body.consent) {
      return NextResponse.json(
        { error: 'Veuillez accepter la politique de confidentialité (RGPD).' },
        { status: 400 }
      );
    }

    recent.push(now);
    submissionLog.set(ip, recent);

    const dataDir = path.join(process.cwd(), 'data');
    await fs.mkdir(dataDir, { recursive: true });
    const leadsFile = path.join(dataDir, 'contact-inquiries.json');

    let existing: unknown[] = [];
    try {
      const prev = await fs.readFile(leadsFile, 'utf-8');
      existing = JSON.parse(prev);
      if (!Array.isArray(existing)) existing = [];
    } catch {
      existing = [];
    }

    existing.unshift({
      id: `lead_${now}`,
      name,
      email,
      phone,
      discipline,
      message,
      createdAt: new Date(now).toISOString(),
    });

    await fs.writeFile(leadsFile, JSON.stringify(existing.slice(0, 200), null, 2));

    return NextResponse.json({
      ok: true,
      message:
        'Votre demande a bien été enregistrée. L’équipe Victory Academy vous répondra très rapidement.',
    });
  } catch {
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l’envoi du message.' },
      { status: 500 }
    );
  }
}
