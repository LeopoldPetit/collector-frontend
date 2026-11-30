import { useEffect, useState } from 'react';
import { fetchPublishedArticles } from '../api';
import { categoryLabel, formatEuro } from '../format';
import { Article, ArticlePage } from '../types';

interface CatalogPageProps {
  loadArticles?: (cursor?: string) => Promise<ArticlePage>;
}

const loadPublished = (cursor?: string) => fetchPublishedArticles(cursor);

export function CatalogPage({ loadArticles = loadPublished }: CatalogPageProps) {
  const [articles, setArticles] = useState<Article[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setArticles(null);
    setNextCursor(null);
    setFailed(false);
    loadArticles()
      .then((page) => {
        if (active) {
          setArticles(page.items);
          setNextCursor(page.nextCursor);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [loadArticles]);

  async function loadMore() {
    if (!nextCursor || loadingMore) return;

    setLoadingMore(true);
    setMoreFailed(false);
    try {
      const page = await loadArticles(nextCursor);
      setArticles((current) =>
        current ? [...current, ...page.items] : page.items,
      );
      setNextCursor(page.nextCursor);
    } catch {
      setMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  }

  if (failed) {
    return <p role="alert">Impossible de charger le catalogue.</p>;
  }
  if (articles === null) {
    return <p role="status">Chargement du catalogue…</p>;
  }
  if (articles.length === 0) {
    return <p>Aucun article publié pour le moment.</p>;
  }

  return (
    <section aria-labelledby="catalog-title">
      <h2 id="catalog-title">Catalogue</h2>
      <ul className="article-list">
        {articles.map((article) => (
          <li key={article.id}>
            <h3>{article.title}</h3>
            <p>{article.description}</p>
            <p>
              Prix : {formatEuro(article.price)} · Frais de port :{' '}
              {formatEuro(article.shippingCost)}
            </p>
            <p>Catégorie : {categoryLabel(article.category)}</p>
          </li>
        ))}
      </ul>
      {moreFailed && (
        <p role="alert">Impossible de charger la suite du catalogue.</p>
      )}
      {nextCursor && (
        <button type="button" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Chargement…' : 'Charger la suite'}
        </button>
      )}
    </section>
  );
}
