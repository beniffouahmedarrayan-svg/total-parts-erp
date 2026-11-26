import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// Define roles that can access specific paths
const routePermissions: Record<string, string[]> = {
  '/dashboard': ['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN'],
  '/admin': ['SUPER_ADMIN'],
  '/portal': ['CLIENT_B2B'],
};

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'fallback-secret-key-for-development-only'
);

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const path = request.nextUrl.pathname;

  // Allow auth routes to be accessed without token
  if (path.startsWith('/login') || path.startsWith('/reset-password')) {
    if (token) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // API Routes protection (excluding auth)
  if (path.startsWith('/api') && !path.startsWith('/api/auth')) {
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    try {
      await jwtVerify(token, secret);
      return NextResponse.next();
    } catch (error) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
  }

  // If no token and trying to access protected UI routes, redirect to login
  if (!token) {
    if (path.startsWith('/dashboard') || path.startsWith('/admin') || path.startsWith('/portal')) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  // Token is present, verify and check RBAC
  try {
    const { payload } = await jwtVerify(token, secret);
    const userRole = payload.role as string;

    // Check RBAC for UI routes
    let hasAccess = true;
    if (path.startsWith('/dashboard/admin') && !routePermissions['/admin'].includes(userRole)) {
      hasAccess = false;
    } else if (path.startsWith('/dashboard') && !routePermissions['/dashboard'].includes(userRole)) {
      hasAccess = false;
    } else if (path.startsWith('/portal') && !routePermissions['/portal'].includes(userRole)) {
      hasAccess = false;
    }

    if (!hasAccess) {
      // Redirect to appropriate landing page based on role if access denied
      if (userRole === 'CLIENT_B2B') return NextResponse.redirect(new URL('/portal', request.url));
      if (userRole === 'SUPER_ADMIN') return NextResponse.redirect(new URL('/dashboard/admin', request.url));
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Pass the user role in headers for downstream use
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-role', userRole);
    requestHeaders.set('x-user-id', payload.userId as string);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    // Invalid token, clear cookie and redirect
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('token');
    return response;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public).*)'],
};
