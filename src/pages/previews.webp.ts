// The preview sheet's address: one small WebP with a tiny copy of every
// card's picture, which a late card's frame draws enlarged until its own
// picture arrives. It is made here, at build, from the same catalogue the home
// page draws, so that it cannot fall behind the pictures or the rows. Without
// it a waiting frame would have only its flat colour.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildPage } from '../catalogue/rows';
import { previewSheet } from '../build/preview-sheet';

export const GET: APIRoute = async () => {
  const entries = await getCollection('entries');
  const [config] = await getCollection('catalogue');
  if (config === undefined)
    throw new Error('src/content/catalogue.json is missing.');
  const page = buildPage(
    entries.map((entry) => ({ id: entry.id, ...entry.data })),
    config.data,
  );
  const pictures = new Map<string, string>();
  for (const row of page.rows)
    for (const card of row.cards) {
      // Astro gives the file's path as fsPath on what image() returns.
      const file = (card.picture as ImageMetadata & { fsPath?: string }).fsPath;
      if (file === undefined)
        throw new Error(`${card.id}: Astro gave no file path for the picture`);
      pictures.set(card.id, file);
    }
  const sheet = await previewSheet(pictures);
  return new Response(new Uint8Array(sheet), {
    headers: { 'Content-Type': 'image/webp' },
  });
};
