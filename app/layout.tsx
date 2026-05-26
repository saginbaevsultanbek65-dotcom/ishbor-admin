import type { Metadata } from 'next'
import './globals.css'
import AdminShell from './AdminShell'

export const metadata: Metadata = {
  title: 'IshBor Admin',
  description: 'IshBor Admin Panel',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  )
}
