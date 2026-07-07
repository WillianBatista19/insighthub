import NextAuth from 'next-auth'
import { NextResponse } from 'next/server'
import { authConfig } from '@/lib/auth.config'

const { auth } = NextAuth(authConfig)

const PROTECTED_PATHS = ['/dashboard', '/pages', '/events', '/settings']
const AUTH_PATHS = ['/login', '/register']

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const isProtected = PROTECTED_PATHS.some((path) => nextUrl.pathname.startsWith(path))
  const isAuthPage = AUTH_PATHS.some((path) => nextUrl.pathname.startsWith(path))

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', nextUrl))
  }

  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', nextUrl))
  }
})

export const config = {
  matcher: ['/dashboard/:path*', '/pages/:path*', '/events/:path*', '/settings/:path*', '/login', '/register'],
}
