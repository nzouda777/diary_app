import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Vérifier si l'utilisateur est connecté en vérifiant les cookies
  const isAuthenticated = request.cookies.has('laravel_session') // Ajustez selon le nom de votre cookie de session

  // Liste des chemins qui nécessitent une authentification
  const protectedPaths = ['/dashboard', '/dashboard/new', '/dashboard/edit']
  
  // Vérifier si le chemin actuel est protégé
  const isProtectedPath = protectedPaths.some(path => 
    request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`)
  )

  // Si le chemin est protégé et que l'utilisateur n'est pas authentifié, rediriger vers la page de connexion
  if (isProtectedPath && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Si l'utilisateur est déjà authentifié et essaie d'accéder à la page de connexion ou d'inscription, rediriger vers le tableau de bord
  if (isAuthenticated && (request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/register')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
}