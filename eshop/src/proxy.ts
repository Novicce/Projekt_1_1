import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const isAdminRoute = req.nextUrl.pathname.startsWith('/admin')
  const isAdminApiRoute = req.nextUrl.pathname.startsWith('/api/admin')
  const isAccountRoute = req.nextUrl.pathname.startsWith('/account')

  if (isAdminRoute || isAdminApiRoute || isAccountRoute) {
    if (!req.auth) {
      if (isAdminApiRoute) {
        return NextResponse.json({ error: 'Nepřihlášeno.' }, { status: 401 })
      }
      const url = new URL('/login', req.nextUrl.origin)
      url.searchParams.set('callbackUrl', req.nextUrl.pathname)
      return NextResponse.redirect(url)
    }
    if ((isAdminRoute || isAdminApiRoute) && req.auth.user.role !== 'ADMIN') {
      if (isAdminApiRoute) {
        return NextResponse.json({ error: 'Nemáte oprávnění.' }, { status: 403 })
      }
      return NextResponse.redirect(new URL('/', req.nextUrl.origin))
    }
  }
})

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*', '/account/:path*'],
}
