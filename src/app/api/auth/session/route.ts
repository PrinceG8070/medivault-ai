import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('medivault_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie);
    return NextResponse.json({ success: true, authenticated: true, user: session });
  } catch (error) {
    return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, role, name, patientId } = body;

    if (!email || !role || !name) {
      return NextResponse.json({ error: 'Missing required email, role, or name fields.' }, { status: 400 });
    }

    // Verify or automatically register the user in the database
    let user = await db.user.findUnique({
      where: { email },
    });

    if (!user) {
      const targetPatientId = role === 'PATIENT' ? (patientId || `MV-${Math.floor(1000 + Math.random() * 9000)}-X${Math.floor(1 + Math.random() * 9)}`) : null;
      user = await db.user.create({
        data: {
          email,
          role,
          name,
          patientId: targetPatientId,
        },
      });
    }

    // Prepare session payload
    const sessionPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      patientId: user.patientId,
    };

    // Set secure HTTP-Only Cookie
    const cookieStore = await cookies();
    cookieStore.set('medivault_session', JSON.stringify(sessionPayload), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });

    return NextResponse.json({
      success: true,
      user: sessionPayload,
    });
  } catch (error: any) {
    console.error('[Session Create Error]:', error);
    return NextResponse.json({ error: error?.message || 'Internal server error constructing session.' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete('medivault_session');
    return NextResponse.json({ success: true, message: 'Session cleared successfully.' });
  } catch (error: any) {
    console.error('[Session Delete Error]:', error);
    return NextResponse.json({ error: 'Failed to clear session.' }, { status: 500 });
  }
}
