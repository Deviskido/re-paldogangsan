'use client';

import { useEffect, useRef } from 'react';
import { track } from '@/lib/analytics';

export function useSearchAnalytics(event: 'mall_search' | 'product_search', query: string, count: number) {
  const lastSearch = useRef(query.trim());
  useEffect(() => {
    const term = query.trim();
    if (!term) {
      lastSearch.current = '';
      return;
    }
    if (lastSearch.current === term) return;
    const timer = window.setTimeout(() => {
      lastSearch.current = term;
      track(event, { query_length: Array.from(term).length, result_count: count, zero_results: count === 0 });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [event, query, count]);
}
