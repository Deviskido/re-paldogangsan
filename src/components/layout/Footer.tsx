import Link from 'next/link';
import AnalyticsSettings from './AnalyticsSettings';
import { BRAND } from '@/config/brand';

export default function Footer() {
  return <footer className="bg-emerald-950 text-emerald-100 py-10">
    <div className="site-width flex flex-wrap justify-between gap-6">
      <div><p className="text-xl font-bold text-white">{BRAND.name}</p><p className="text-sm mt-2">{BRAND.tagline}</p></div>
      <div className="flex flex-wrap items-center gap-6">
        <Link href="/about">서비스 소개</Link>
        <Link href="/contact">문의 안내</Link>
        <Link href="/malls">쇼핑몰 목록</Link>
        <AnalyticsSettings />
      </div>
    </div>
  </footer>;
}
