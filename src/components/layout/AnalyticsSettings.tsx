'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { analyticsConfigured, setAnalyticsEnabled, track } from '@/lib/analytics';
import { BRAND } from '@/config/brand';

const storageKey = BRAND.storageKeys.analytics;
type Choice = 'allow' | 'deny' | null;

export default function AnalyticsSettings() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<Choice>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!analyticsConfigured) return;
    function sync() {
      let saved = null;
      try { saved = localStorage.getItem(storageKey); } catch { /* session-only choice */ }
      const value = saved === 'allow' || saved === 'deny' ? saved : null;
      setAnalyticsEnabled(value === 'allow');
      setChoice(value);
      setOpen(value === null);
    }
    function onStorage(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) sync();
    }
    sync();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Next updates the URL for each search character. Count only route changes.
  useEffect(() => {
    if (choice === 'allow' && pathname) track('$pageview', {});
  }, [choice, pathname]);

  function choose(value: 'allow' | 'deny') {
    try { localStorage.setItem(storageKey, value); } catch { /* session-only choice */ }
    setAnalyticsEnabled(value === 'allow');
    setChoice(value);
    setOpen(false);
  }

  if (!analyticsConfigured) return null;
  return <>
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>이용 분석 설정</button>
    {open && <aside aria-label="선택적 이용 분석" className="fixed z-50 bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:max-w-md rounded-2xl border bg-background text-foreground shadow-xl p-5">
      <h2 className="font-bold">서비스 개선을 위한 이용 분석</h2>
      <p className="text-sm leading-6 text-muted-foreground my-3">허용하면 이 브라우저에 임의의 식별자를 저장하고 방문 페이지, 기기 정보, 지역 선택, 검색어 길이와 결과 수, 판매처 클릭을 PostHog Cloud로 전송합니다. 검색어 원문과 화면은 기록하지 않습니다.</p>
      <p className="text-sm text-muted-foreground mb-4">거부해도 모든 기능을 이용할 수 있으며, 하단에서 언제든 변경할 수 있습니다.</p>
      <div className="flex gap-3">
        <button type="button" className="flex-1 border rounded-lg py-2.5 font-bold hover:bg-[var(--wash)]" onClick={() => choose('deny')}>{choice === 'allow' ? '허용 철회' : '거부'}</button>
        <button type="button" className="flex-1 rounded-lg py-2.5 font-bold text-background bg-[var(--pine)]" onClick={() => choose('allow')}>{choice === 'allow' ? '허용 유지' : '허용'}</button>
      </div>
    </aside>}
  </>;
}
