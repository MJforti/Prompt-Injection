'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { DemoBanner } from '@/components/DemoBanner'
import { Sidebar } from '@/components/Sidebar'

export function ConditionalLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  // Landing page renders without sidebar
  if (pathname === '/') {
    return <>{children}</>
  }

  return (
    <div className="lg:flex lg:min-h-screen">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-7xl">
          <DemoBanner />
          {children}
        </div>
      </main>
    </div>
  )
}
