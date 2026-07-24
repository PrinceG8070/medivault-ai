import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');
    const patientId = searchParams.get('patientId');

    if (!email && !patientId) {
      return NextResponse.json(
        { success: false, error: 'Either email or patientId is required' },
        { status: 400 }
      );
    }

    const user = await db.user.findFirst({
      where: {
        OR: [
          email ? { email } : undefined,
          patientId ? { patientId } : undefined
        ].filter(Boolean) as any
      }
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        notFound: true,
        error: 'User not found in database'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: user
    });
  } catch (error: any) {
    console.error('[API Patient Profile GET Error]:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Server error fetching user profile' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      email,
      name,
      role = 'PATIENT',
      patientId,
      phone,
      age,
      gender,
      bloodGroup,
      baselineGlucoseTarget,
      baselineBPTarget,
      allergies,
      conditions,
      emergencyContact
    } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Generate unique patientId if not provided and user is PATIENT
    let activePatientId = patientId;
    if (!activePatientId && role === 'PATIENT') {
      activePatientId = `MV-${Math.floor(1000 + Math.random() * 9000)}-X${Math.floor(1 + Math.random() * 9)}`;
    }

    const user = await db.user.upsert({
      where: { email },
      update: {
        name,
        role,
        patientId: activePatientId,
        phone,
        age: age ? String(age) : undefined,
        gender,
        bloodGroup,
        baselineGlucoseTarget,
        baselineBPTarget,
        allergies,
        conditions,
        emergencyContact
      },
      create: {
        email,
        name,
        role,
        patientId: activePatientId,
        phone,
        age: age ? String(age) : undefined,
        gender,
        bloodGroup,
        baselineGlucoseTarget,
        baselineBPTarget,
        allergies,
        conditions,
        emergencyContact
      }
    });

    return NextResponse.json({
      success: true,
      data: user
    });
  } catch (error: any) {
    console.error('[API Patient Profile POST Error]:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Server error saving user profile' },
      { status: 500 }
    );
  }
}
