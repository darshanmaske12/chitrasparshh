import { useCallback, useEffect, useState } from 'react';
import { isSampleFallbackEnabled } from '../services/api';

/**
 * Fetches dynamic content from the Node.js REST API.
 * Gracefully shows loading skeleton, empty state, error state, or clearly marked sample fallback.
 */
export function useCollection(fetcher, fallbackData = [], deps = []) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSample, setIsSample] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      const list = Array.isArray(result) ? result : (result && result.items) || [];
      setItems(list);
      setIsSample(false);
    } catch (err) {
      if (isSampleFallbackEnabled() && fallbackData.length > 0) {
        setItems(fallbackData);
        setIsSample(true);
        setError(null);
      } else {
        setItems([]);
        setIsSample(false);
        setError(err.message || 'Could not load content from the studio API.');
      }
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    load();
  }, [load]);

  return { items, loading, error, isSample, retry: load };
}
