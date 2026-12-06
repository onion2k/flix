// Makes the preview sheet, for the build alone: a tiny copy of each card's
// picture, 16 by 9 pixels with an edge of its own outermost pixels round it,
// laid out as src/catalogue/preview.ts says, in one WebP file. A late card's
// frame draws its copy enlarged, and so blurred, until its own picture
// arrives (src/scripts/pictures.ts, site.css). It is here and not in
// src/catalogue because it needs sharp and the files. Nothing in it has chance
// or time, so the same pictures give the same bytes on every build, which the
// weight gate needs. Without it every late frame would wait in one flat
// colour.
import sharp from 'sharp';
import {
  TILE_EDGE,
  TILE_HEIGHT,
  TILE_WIDTH,
  cellAt,
  sheetIds,
  sheetSize,
} from '../catalogue/preview';

/** The sheet for these pictures, each an id and its file, as WebP bytes. */
export async function previewSheet(
  pictures: ReadonlyMap<string, string>,
): Promise<Buffer> {
  const ids = sheetIds([...pictures.keys()]);
  const { width, height } = sheetSize(ids.length);
  const tiles = await Promise.all(
    ids.map(async (id, index) => {
      const file = pictures.get(id);
      if (file === undefined) throw new Error(`${id}: no picture file`);
      const copy = await sharp(file)
        .resize(TILE_WIDTH, TILE_HEIGHT, { fit: 'cover' })
        .removeAlpha()
        .extend({
          top: TILE_EDGE,
          bottom: TILE_EDGE,
          left: TILE_EDGE,
          right: TILE_EDGE,
          extendWith: 'copy',
        })
        .png()
        .toBuffer();
      return { input: copy, ...cellAt(index) };
    }),
  );
  return sharp({
    create: { width, height, channels: 3, background: '#000000' },
  })
    .composite(tiles)
    .webp({ quality: 80, effort: 6 })
    .toBuffer();
}
