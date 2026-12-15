'use client';

import { useSearchParams } from 'next/navigation';
import { track } from '@/lib/analytics';
import { REGION_NAMES, type Region } from '@/types/mall';

export function useExplorerFilters() {
  const params = useSearchParams();
  const code = params.get('region');
  const region = code && Object.hasOwn(REGION_NAMES, code) ? code as Region : '';

  function update(key: string, value: string | string[]) {
    const next = new URLSearchParams(params);
    next.delete(key);
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item) next.append(key, item);
    }
    const query = next.toString();
    if (query === params.toString()) return;
    // These filters only change client-side data on the current static page.
    const href = query ? `?${query}` : window.location.pathname;
    if (key === 'q') window.history.replaceState(null, '', href);
    else window.history.pushState(null, '', href);
  }

  function selectRegion(code: string, source: 'map' | 'chip' | 'directory') {
    const value = source !== 'directory' && region === code ? '' : code;
    if (value !== region) track('region_filter', { region: value || 'all', source });
    update('region', value);
    return value;
  }

  function reset() {
    if (params.size) window.history.pushState(null, '', window.location.pathname);
  }

  return { params, region, selectRegion, update, reset } as const;
}
