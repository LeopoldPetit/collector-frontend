import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CatalogPage } from './CatalogPage';
import { Article } from '../types';

const article: Article = {
  id: 'art-1',
  title: 'Timbre rare 1920',
  description:
    'Un timbre en excellent état, provenance certifiée, description suffisamment longue.',
  price: '42.00',
  shippingCost: '5.00',
  category: 'timbres',
  status: 'PUBLISHED',
  createdAt: '2026-10-13T08:00:00.000Z',
};

describe('CatalogPage', () => {
  it('affiche les articles publiés avec prix et catégorie', async () => {
    render(
      <CatalogPage
        loadArticles={async () => ({ items: [article], nextCursor: null })}
      />,
    );

    expect(
      await screen.findByRole('heading', { name: 'Timbre rare 1920' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/42,00\s€/)).toBeInTheDocument();
    expect(screen.getByText('Catégorie : Timbres')).toBeInTheDocument();
  });

  it('indique un catalogue vide', async () => {
    render(
      <CatalogPage
        loadArticles={async () => ({ items: [], nextCursor: null })}
      />,
    );

    expect(
      await screen.findByText('Aucun article publié pour le moment.'),
    ).toBeInTheDocument();
  });

  it("affiche une erreur si le chargement échoue", async () => {
    render(
      <CatalogPage loadArticles={() => Promise.reject(new Error('API down'))} />,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Impossible de charger le catalogue.',
    );
  });

  it('charge et ajoute la page suivante', async () => {
    const secondArticle = { ...article, id: 'art-2', title: 'Carte rare' };
    const loadArticles = vi
      .fn()
      .mockResolvedValueOnce({ items: [article], nextCursor: 'cursor-1' })
      .mockResolvedValueOnce({ items: [secondArticle], nextCursor: null });
    render(<CatalogPage loadArticles={loadArticles} />);

    await screen.findByRole('heading', { name: 'Timbre rare 1920' });
    fireEvent.click(screen.getByRole('button', { name: 'Charger la suite' }));

    expect(
      await screen.findByRole('heading', { name: 'Carte rare' }),
    ).toBeInTheDocument();
    expect(loadArticles).toHaveBeenNthCalledWith(2, 'cursor-1');
    expect(
      screen.queryByRole('button', { name: 'Charger la suite' }),
    ).not.toBeInTheDocument();
  });

  it('permet de réessayer si le chargement de la page suivante échoue', async () => {
    const loadArticles = vi
      .fn()
      .mockResolvedValueOnce({ items: [article], nextCursor: 'cursor-1' })
      .mockRejectedValueOnce(new Error('API down'))
      .mockResolvedValueOnce({ items: [], nextCursor: null });
    render(<CatalogPage loadArticles={loadArticles} />);

    await screen.findByRole('heading', { name: 'Timbre rare 1920' });
    fireEvent.click(screen.getByRole('button', { name: 'Charger la suite' }));
    expect(
      await screen.findByText('Impossible de charger la suite du catalogue.'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Charger la suite' }));
    expect(
      await screen.findByRole('heading', { name: 'Timbre rare 1920' }),
    ).toBeInTheDocument();
    expect(loadArticles).toHaveBeenNthCalledWith(3, 'cursor-1');
  });
});
