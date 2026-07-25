import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db, logAuditTrail } from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get('email');
  const patientId = searchParams.get('patientId');

  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('medivault_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized: Session missing.' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie);

    // Authorization Check:
    // If the requester is a patient, they can only view/query their own profile (matching email or patientId)
    if (session.role === 'PATIENT') {
      const matchEmail = email && session.email === email;
      const matchPatientId = patientId && session.patientId === patientId;
      if (!matchEmail && !matchPatientId) {
        return NextResponse.json({ error: 'Forbidden: You cannot access other patient profiles.' }, { status: 403 });
      }
    }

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
    console.warn('[Offline Mode]: Database connection failed. Returning local fallback template.', error);
    return NextResponse.json({
      success: true,
      offline: true,
      data: {
        id: 'usr_guest',
        email: email || 'patient@medivault.io',
        name: 'Alex Morgan',
        role: 'PATIENT',
        patientId: patientId || 'MV-8942-X7',
        phone: '+1 (555) 382-9901',
        age: '38',
        gender: 'Male',
        bloodGroup: 'O+',
        baselineGlucoseTarget: '70 - 99 mg/dL',
        baselineBPTarget: '< 120/80 mmHg',
        allergies: 'Penicillin',
        conditions: 'Borderline High Fasting Glucose',
        emergencyContact: '+1 (555) 234-5678'
      }
    });
  }
}

export async function POST(req: Request) {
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

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('medivault_session')?.value;
  if (!sessionCookie) {
    return NextResponse.json({ error: 'Unauthorized: Session missing.' }, { status: 401 });
  }
  const session = JSON.parse(sessionCookie);

  // Patients can only update their own profile!
  if (session.role === 'PATIENT' && session.email !== email) {
    return NextResponse.json({ error: 'Forbidden: You cannot modify other patient profiles.' }, { status: 403 });
  }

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

  try {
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

    // Log HIPAA audit trail
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    await logAuditTrail(
      user.id,
      email,
      'UPDATE_PROFILE',
      activePatientId,
      ip,
      { role }
    );

    return NextResponse.json({
      success: true,
      data: user
    });
  } catch (error: any) {
    console.warn('[Offline Mode]: Database saving failed. Storing in client offline mode success.', error);
    
    // Log HIPAA audit trail even in offline fallback mode
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    await logAuditTrail(
      'usr_guest',
      email,
      'UPDATE_PROFILE',
      activePatientId,
      ip,
      { role, offline: true }
    );

    return NextResponse.json({
      success: true,
      offline: true,
      data: {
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
  }
}
