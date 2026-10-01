import { describe, expect, it, vi } from 'vitest';

import { InvalidImageError } from '@/utils/image';

import { createActivationService } from './activate';
import { type ProfileInput, profileSchema } from './schema';
import { fakeHash, fakeRepo, fakeStorage } from './test-doubles';

const baseInput = (extra: Record<string, unknown> = {}): ProfileInput =>
  profileSchema.parse({
    name: 'Brownie',
    species: 'dog',
    fullName: 'Ana',
    showEmail: 'on',
    ...extra,
  });

const photo = () =>
  new File([new Uint8Array([1, 2, 3])], 'brownie.jpg', { type: 'image/jpeg' });

function setup(
  repoOverrides = {},
  processAvatar = async (bytes: Uint8Array) => bytes,
) {
  const repo = fakeRepo(repoOverrides);
  const storage = fakeStorage();
  const service = createActivationService({
    repo,
    storage,
    hash: fakeHash,
    processAvatar,
  });
  return { repo, storage, service };
}

describe('activate', () => {
  it('activates without a photo and never touches storage', async () => {
    const activateMedal = vi.fn(async () => ({
      slug: 'abcdefgh',
      petId: 'pet-1',
    }));
    const { service, storage } = setup({ activateMedal });

    await expect(service.activate('token', baseInput())).resolves.toEqual({
      slug: 'abcdefgh',
    });

    expect(storage.uploads).toEqual([]);
    expect(activateMedal).toHaveBeenCalledWith(
      expect.objectContaining({ sessionHash: 'h(token)' }),
    );
  });

  it('treats an empty file input as no photo', async () => {
    const { service, storage } = setup();
    await service.activate('token', baseInput({ avatar: new File([], '') }));
    expect(storage.uploads).toEqual([]);
  });

  it('uploads the processed photo and stores its path on the pet', async () => {
    const activateMedal = vi.fn(async () => ({
      slug: 'abcdefgh',
      petId: 'pet-1',
    }));
    const { service, storage } = setup({ activateMedal });

    await service.activate('token', baseInput({ avatar: photo() }));

    expect(storage.uploads).toEqual(['abcdefgh/photo.webp']);
    expect(activateMedal).toHaveBeenCalledWith(
      expect.objectContaining({
        pet: expect.objectContaining({ avatar_path: 'abcdefgh/photo.webp' }),
      }),
    );
  });

  it('does nothing when the session is invalid', async () => {
    const { service, storage, repo } = setup({
      getEditContext: async () => null,
    });
    const spy = vi.spyOn(repo, 'activateMedal');
    await expect(
      service.activate('token', baseInput({ avatar: photo() })),
    ).rejects.toMatchObject({ code: 'invalid_session' });
    expect(storage.uploads).toEqual([]);
    expect(spy).not.toHaveBeenCalled();
  });

  it('refuses a medal that is not waiting to be activated', async () => {
    const { service } = setup({
      getEditContext: async () => ({
        slug: 'abcdefgh',
        status: 'active' as const,
        sessionExpiresAt: 'x',
        email: 'a@b.co',
      }),
    });
    await expect(service.activate('token', baseInput())).rejects.toMatchObject({
      code: 'not_activatable',
    });
  });

  it('reports an unreadable photo without uploading anything', async () => {
    const { service, storage } = setup({}, async () => {
      throw new InvalidImageError('unreadable');
    });
    await expect(
      service.activate('token', baseInput({ avatar: photo() })),
    ).rejects.toMatchObject({ code: 'invalid_image' });
    expect(storage.uploads).toEqual([]);
  });

  it('reports a photo that is too large', async () => {
    const { service, storage } = setup({}, async () => {
      throw new InvalidImageError('too_large');
    });
    await expect(
      service.activate('token', baseInput({ avatar: photo() })),
    ).rejects.toMatchObject({ code: 'photo_too_large' });
    expect(storage.uploads).toEqual([]);
  });

  it('removes the uploaded photo when the database rejects the activation', async () => {
    const failure = new Error('constraint violated');
    const { service, storage } = setup({
      activateMedal: async () => {
        throw failure;
      },
    });

    await expect(
      service.activate('token', baseInput({ avatar: photo() })),
    ).rejects.toBe(failure);
    expect(storage.removed).toEqual(['abcdefgh/photo.webp']);
  });
});
