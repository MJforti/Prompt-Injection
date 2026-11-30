'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { DemoBanner } from '@/components/DemoBanner'
import { Sidebar } from '@/components/Sidebar'

export function ConditionalLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  // Landing page and dashboard have their own full-screen nav
  if (pathname === '/' || pathname === '/dashboard') {
    return <>{children}</>
  }

  return (
    <div
      className="relative min-h-screen lg:flex"
      style={{ background: '#f0ede8' }}
    >
      {/* Gradient mesh — gives the sidebar and main cards something to blur against */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-[500px] h-[500px] rounded-full opacity-50" style={{ background: 'radial-gradient(circle, #ff7a2f33 0%, transparent 70%)' }} />
        <div className="absolute top-1/4 right-[-80px] w-[480px] h-[480px] rounded-full opacity-35" style={{ background: 'radial-gradient(circle, #6366f122 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-60px] left-1/3 w-[560px] h-[360px] rounded-full opacity-30" style={{ background: 'radial-gradient(circle, #10b98122 0%, transparent 70%)' }} />
        <div className="absolute top-2/3 right-1/4 w-[320px] h-[320px] rounded-full opacity-25" style={{ background: 'radial-gradient(circle, #f59e0b1a 0%, transparent 70%)' }} />
      </div>

      <div className="relative z-10 lg:flex lg:w-full">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-7xl">
            <DemoBanner />
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
