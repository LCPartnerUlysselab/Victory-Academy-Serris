import type { MetadataRoute } from 'next';
import { DEFAULT_CLUB_DATA } from '@/lib/default-club-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.APP_URL || 'https://www.victoryacademy.fr';
  const now = new Date();

  const disciplinePages: MetadataRoute.Sitemap = DEFAULT_CLUB_DATA.disciplines.map(
    (d) => ({
      url: `${baseUrl}/disciplines/${d.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    })
  );

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...disciplinePages,
    {
      url: `${baseUrl}/mentions-legales`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/politique-confidentialite`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/cgv`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}
