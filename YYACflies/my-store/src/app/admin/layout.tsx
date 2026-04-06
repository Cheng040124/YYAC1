import { redirect } from 'next/navigation'
import { isAdminAuthenticated } from '@/lib/auth'
import Link from 'next/link'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const isLogin = await isAdminAuthenticated()

  // Allow login page to render without auth check
  return (
    <div style={{ minHeight: '100vh', background: '#f8f8f8', fontFamily: 'inherit' }}>
      {children}
    </div>
  )
}
