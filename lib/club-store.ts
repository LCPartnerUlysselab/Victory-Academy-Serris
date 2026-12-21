import fs from 'fs/promises';
import path from 'path';
import type { ClubData } from './club-types';
import { DEFAULT_CLUB_DATA } from './default-club-data';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'club-data.json');

export async function getClubData(): Promise<ClubData> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<ClubData>;
    return {
      ...DEFAULT_CLUB_DATA,
      ...parsed,
      clubInfo: {
        ...DEFAULT_CLUB_DATA.clubInfo,
        ...(parsed.clubInfo ?? {}),
      },
    };
  } catch {
    return DEFAULT_CLUB_DATA;
  }
}

export async function saveClubData(nextData: ClubData): Promise<ClubData> {
  const payload: ClubData = {
    ...nextData,
    updatedAt: new Date().toISOString(),
  };
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(payload, null, 2), 'utf-8');
  return payload;
}
