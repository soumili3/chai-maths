import { Analytics } from '@vercel/analytics/next'
import { DM_Sans, Manrope } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const manrope = Manrope({ subsets: ['latin'], variable: '--manrope' })
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--dm-sans' })

export const metadata: Metadata = {
  title: 'Chai Maths — Split the bill, not the friendship',
  description: 'A simple way to split chai and café bills with friends, down to the paisa.',
  applicationName: 'Chai Maths',
  generator: 'v0.app',
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#F8F3EA', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN" className="bg-background"><body className={`${manrope.variable} ${dmSans.variable} font-sans antialiased`}>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
