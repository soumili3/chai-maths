import { Analytics } from '@vercel/analytics/next'
import { Geist, Geist_Mono } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--geist-mono' })

export const metadata: Metadata = {
  title: 'Chai Maths — Split the bill, not the friendship',
  description: 'Split food and chai bills with friends in seconds. Accurate to the paisa, simple to share.',
  applicationName: 'Chai Maths',
  generator: 'v0.app',
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#f6f5f1', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN" className="bg-background"><body className={`${geist.variable} ${geistMono.variable} font-sans antialiased`}>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
