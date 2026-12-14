import type { PostHog } from 'posthog-js';

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const region = process.env.NEXT_PUBLIC_POSTHOG_REGION;
// Arbitrary endpoints (including self-hosting and proxies) are deliberately unsupported.
const host = region === 'us' ? 'https://us.i.posthog.com'
  : region === 'eu' ? 'https://eu.i.posthog.com' : undefined;
export const analyticsConfigured = Boolean(host && token && /^phc_[a-zA-Z0-9_-]+$/.test(token));

type Search = { query_length: number; result_count: number; zero_results: boolean };
type Events = {
  $pageview: Record<string, never>;
  region_filter: { region: string; source: 'map' | 'chip' | 'directory' };
  mall_search: Search;
  product_search: Search;
  mall_click: { mall_id: string; mall_name: string; region: string; position: number; destination: 'website' | 'app_guide' };
  category_click: { category: string; selected: boolean };
  product_click: { product_id: string; mall_id: string; region: string };
};

let enabled = false;
let client: PostHog | undefined;
let loading: Promise<PostHog | undefined> | undefined;

// Keep device and session dimensions, but exclude SDK-added URLs, campaign
// parameters and profile updates that may contain the search field's ?q= value.
const allowed = new Set([
  'token', 'distinct_id', '$device_id', '$session_id', '$window_id', '$insert_id',
  '$lib', '$lib_version', '$browser', '$browser_version', '$os', '$os_version',
  '$device_type', '$screen_height', '$screen_width', '$viewport_height', '$viewport_width',
  '$host', '$pathname', '$current_url', '$process_person_profile', '$is_identified',
  'query_length', 'result_count', 'zero_results', 'region', 'source', 'mall_id',
  'mall_name', 'position', 'destination', 'category', 'selected', 'product_id',
]);

async function start() {
  const { default: posthog } = await import('posthog-js');
  if (!enabled || !token || !host) return;
  client = posthog.init(token, {
    api_host: host,
    persistence: 'localStorage',
    person_profiles: 'never',
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_performance: false,
    capture_heatmaps: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    save_referrer: false,
    store_google: false,
    before_send(event) {
      if (!enabled || !event?.properties.paldogangsan_event) return null;
      const props = event.properties;
      for (const key of Object.keys(props)) {
        if (!allowed.has(key)) delete props[key];
      }
      props.$current_url = location.origin + props.$pathname;
      delete event.$set;
      delete event.$set_once;
      return event;
    },
  });
  if (client.has_opted_out_capturing()) client.opt_in_capturing({ captureEventName: false });
  return client;
}

export function setAnalyticsEnabled(value: boolean) {
  if (!analyticsConfigured || typeof window === 'undefined' || enabled === value) return;
  enabled = value;
  if (!value) {
    client?.opt_out_capturing();
    loading = undefined;
  } else if (client) {
    client.opt_in_capturing({ captureEventName: false });
    loading = Promise.resolve(client);
  } else {
    loading = start().catch(() => undefined);
  }
}

export function track<K extends keyof Events>(name: K, properties: Events[K]) {
  if (!enabled || !loading) return;
  const pending = loading;
  const pathname = window.location.pathname;
  void pending.then(sdk => {
    if (enabled && pending === loading) {
      sdk?.capture(name, { ...properties, $pathname: pathname, paldogangsan_event: true });
    }
  }).catch(() => { /* Analytics must never interrupt navigation. */ });
}
