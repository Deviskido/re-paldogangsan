import type { Metadata } from 'next'

import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import { BRAND, BRAND_META_TITLE } from '@/config/brand'
import '../styles/globals.css'

export const metadata: Metadata = {
  title: BRAND_META_TITLE,
  description: BRAND.description,
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){var theme;try{theme=localStorage.getItem(${JSON.stringify(BRAND.storageKeys.theme)})}catch(e){}document.documentElement.classList.toggle('dark',theme==='dark'||(theme!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches))})()` }} />
      </head>
      <body className="antialiased">
        <div className="min-h-screen flex flex-col">
          <Navigation />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
