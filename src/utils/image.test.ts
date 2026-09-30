import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import {
  AVATAR_MAX_BYTES,
  AVATAR_SIZE,
  InvalidImageError,
  processAvatar,
} from './image';

async function photo(width: number, height: number) {
  const buffer = await sharp({
    create: { width, height, channels: 3, background: '#e46212' },
  })
    .jpeg()
    .withExif({ IFD0: { Copyright: 'secret' } })
    .toBuffer();
  return new Uint8Array(buffer);
}

describe('processAvatar', () => {
  it('returns a square WebP of the avatar size', async () => {
    const output = await processAvatar(await photo(1200, 800));
    const meta = await sharp(output).metadata();
    expect(meta.format).toBe('webp');
    expect(meta.width).toBe(AVATAR_SIZE);
    expect(meta.height).toBe(AVATAR_SIZE);
  });

  it('drops the metadata of the original (EXIF, GPS)', async () => {
    const input = await photo(600, 600);
    expect((await sharp(input).metadata()).exif).toBeDefined();
    const output = await processAvatar(input);
    expect((await sharp(output).metadata()).exif).toBeUndefined();
  });

  it('rejects files that are not images', async () => {
    await expect(
      processAvatar(new TextEncoder().encode('not an image')),
    ).rejects.toBeInstanceOf(InvalidImageError);
  });

  it('rejects empty and oversized files', async () => {
    await expect(processAvatar(new Uint8Array(0))).rejects.toBeInstanceOf(
      InvalidImageError,
    );
    await expect(
      processAvatar(new Uint8Array(AVATAR_MAX_BYTES + 1)),
    ).rejects.toBeInstanceOf(InvalidImageError);
  });
});
