import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ConditionalLayout } from '@/components/ConditionalLayout'
import './globals.css'

export const metadata: Metadata = {
  title: 'ContextShield',
  description:
    'Evaluating prompt-engineering strategies against indirect prompt injection. Prompt Engineering (SCSE4041), Bennett University.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <ConditionalLayout>{children}</ConditionalLayout>
      </body>
    </html>
  )
}
