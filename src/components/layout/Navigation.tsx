'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Home, Search, Tag, Store, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import { BRAND } from '@/config/brand';

const navItems = [
  { href: '/', label: '홈', icon: Home },
  { href: '/search', label: '검색', icon: Search },
  { href: '/categories', label: '카테고리', icon: Tag },
  { href: '/malls', label: '쇼핑몰', icon: Store },
];

export default function Navigation() {
  const pathname = usePathname()?.replace(/\/$/, '') || '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus(); }
    }
    function onPointer(event: PointerEvent) {
      if (!navigation.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    const media = window.matchMedia('(min-width: 768px)');
    const close = () => { if (media.matches) setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    media.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      media.removeEventListener('change', close);
    };
  }, [menuOpen]);

  const links = navItems.map(({ href, label, icon: Icon }) => {
    const active = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? 'page' : undefined}
        onClick={() => setMenuOpen(false)}
        className="nav-link"
      >
        <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
        {label}
      </Link>
    );
  });

  return (
    <nav ref={navigation} aria-label="주 메뉴" className="border-b">
      <div className="site-width">
        <div className="flex items-center justify-between gap-3 h-16 md:h-[76px]">
          <Link href="/" className="brand" onClick={() => setMenuOpen(false)}>
            <Image src="/icon.svg" width={42} height={36} alt="" />
            {BRAND.name}
          </Link>
          <div className="flex items-center gap-1">
            <div className="hidden md:flex items-center gap-7 lg:gap-9 mr-4">{links}</div>
            <ThemeToggle />
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
              onClick={() => setMenuOpen(open => !open)}
              className="md:hidden rounded-lg p-3 text-muted-foreground hover:text-foreground hover:bg-[var(--wash)]"
            >
              {menuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
            </button>
          </div>
        </div>
        <div id="mobile-navigation" hidden={!menuOpen} className="md:hidden border-t py-3">
          {links}
        </div>
      </div>
    </nav>
  );
}
