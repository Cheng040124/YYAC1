import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminCredentials, setAdminSession, clearAdminSession } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const body = await req.json()

  if (body._action === 'logout') {
    await clearAdminSession()
    return NextResponse.json({ success: true })
  }

  const { username, password } = body
  const valid = await verifyAdminCredentials(username, password)

  if (!valid) {
    return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 })
  }

  await setAdminSession()
  return NextResponse.json({ success: true })
}

export async function GET(req: NextRequest) {
  const action = req.nextUrl.searchParams.get('action')
  if (action === 'logout') {
    await clearAdminSession()
    return NextResponse.redirect(new URL('/admin/login', req.url))
  }
  return NextResponse.json({ error: 'Not found' }, { status: 404 })
}
