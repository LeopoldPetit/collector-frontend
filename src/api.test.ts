import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchPublishedArticles } from './api';
import { config } from './config';

describe('fetchPublishedArticles', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('demande les articles publiés sans curseur pour la première page', async () => {
    const page = { items: [], nextCursor: 'next' };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(page), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchPublishedArticles()).resolves.toEqual(page);
    expect(fetchMock).toHaveBeenCalledWith(
      `${config.apiUrl}/articles?status=published`,
    );
  });

  it('encode le curseur pour charger la page suivante', async () => {
    const page = { items: [], nextCursor: null };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(page), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchPublishedArticles('a/b +')).resolves.toEqual(page);
    expect(fetchMock).toHaveBeenCalledWith(
      `${config.apiUrl}/articles?status=published&cursor=a%2Fb+%2B`,
    );
  });

  it('remonte une erreur API explicite en cas de réponse invalide', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'Curseur invalide' }), {
          status: 400,
        }),
      ),
    );

    await expect(fetchPublishedArticles('bad')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Curseur invalide',
      status: 400,
    } satisfies Partial<ApiError>);
  });
});
