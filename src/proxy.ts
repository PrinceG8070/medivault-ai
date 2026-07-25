import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  // Presentation/Demo Bypass: Let requests pass to pages where local storage session handles authentication fallback
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
};
