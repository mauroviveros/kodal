import sharp from 'sharp';

/** Keep in sync with security.actionBodySizeLimit in astro.config.mjs. */
export const AVATAR_MAX_BYTES = 4 * 1024 * 1024;
export const AVATAR_SIZE = 512;

export class InvalidImageError extends Error {
  constructor(readonly reason: 'empty' | 'too_large' | 'unreadable') {
    super(reason);
    this.name = 'InvalidImageError';
  }
}

/**
 * Normalizes an uploaded photo: applies the EXIF orientation, crops to a square,
 * resizes to 512 px and re-encodes as WebP. Re-encoding drops all metadata (GPS included).
 */
export async function processAvatar(input: Uint8Array): Promise<Uint8Array> {
  if (input.byteLength === 0) throw new InvalidImageError('empty');
  if (input.byteLength > AVATAR_MAX_BYTES)
    throw new InvalidImageError('too_large');

  try {
    const output = await sharp(input, {
      failOn: 'error',
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: 'cover' })
      .webp({ quality: 82 })
      .toBuffer();
    return new Uint8Array(output);
  } catch {
    throw new InvalidImageError('unreadable');
  }
}
