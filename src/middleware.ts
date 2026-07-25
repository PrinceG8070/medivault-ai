import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get('medivault_session')?.value;
  const { pathname } = request.nextUrl;

  // Let public routes, static assets, and main landing pages pass through
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/api/auth/session') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname === '/' ||
    pathname === '/sample_quest_report.pdf' ||
    pathname === '/sample_labcorp_report.pdf'
  ) {
    return NextResponse.next();
  }

  // If session is missing, redirect to login
  if (!sessionCookie) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized: Session missing' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const session = JSON.parse(sessionCookie);
    const role = session.role; // 'PATIENT' | 'DOCTOR' | 'ADMIN'

    // Role authorization check
    if (pathname.startsWith('/patient') && role !== 'PATIENT' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (pathname.startsWith('/doctor') && role !== 'DOCTOR' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (pathname.startsWith('/api/doctor') && role !== 'DOCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Access denied' }, { status: 403 });
    }

    if (pathname.startsWith('/api/patient') && role !== 'PATIENT' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Access denied' }, { status: 403 });
    }
  } catch (err) {
    // If cookie corruption occurs, clear it and redirect to login
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized: Invalid session' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
};
