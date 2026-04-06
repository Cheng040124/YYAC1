import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '私域精选商店',
  description: '精选好物，品质保证',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
