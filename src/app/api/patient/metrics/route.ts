import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { patientMetricsQuerySchema } from '@/lib/validations';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('medivault_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized: Session missing.' }, { status: 401 });
    }
    const session = JSON.parse(sessionCookie);

    const { searchParams } = new URL(req.url);
    const patientIdParam = searchParams.get('patientId') || '';

    // Validate request parameters using Zod
    const parseResult = patientMetricsQuerySchema.safeParse({ patientId: patientIdParam });

    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing or invalid query parameter.',
          details: parseResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const patientId = parseResult.data.patientId;

    // Authorization Check:
    // If the requester is a patient, they can only query their own patientId metrics!
    if (session.role === 'PATIENT' && session.patientId !== patientId) {
      return NextResponse.json({ error: 'Forbidden: You cannot access metrics for other patients.' }, { status: 403 });
    }
    let aggregatedTrends: any[] = [];
    let isMockFallback = false;

    try {
      // Query the database for the patient's metrics chronologically
      const metrics = await db.healthMetric.findMany({
        where: { patientId },
        orderBy: { recordedAt: 'asc' },
      });

      if (metrics && metrics.length > 0) {
        // Group and aggregate trends by date (Blood Pressure, Glucose, Hemoglobin)
        const groupedByDate: Record<string, {
          date: string;
          month: string;
          bloodPressure?: string;
          glucose?: number;
          hemoglobin?: number;
          otherMetrics: Record<string, string>;
        }> = {};

        metrics.forEach((m: any) => {
          const dateStr = m.recordedAt.toISOString().split('T')[0];
          const dateObj = new Date(m.recordedAt);
          const monthName = dateObj.toLocaleDateString('en-US', { month: 'short' });

          if (!groupedByDate[dateStr]) {
            groupedByDate[dateStr] = {
              date: dateStr,
              month: monthName,
              otherMetrics: {},
            };
          }

          const normName = m.metricName.toLowerCase();
          const rawVal = m.value;

          if (normName.includes('glucose') || normName.includes('sugar')) {
            const parsed = parseFloat(rawVal.match(/[\d.]+/)?.[0] || '');
            if (!isNaN(parsed)) {
              groupedByDate[dateStr].glucose = parsed;
            }
          } else if (normName.includes('pressure') || normName.includes('bp')) {
            groupedByDate[dateStr].bloodPressure = rawVal;
          } else if (normName.includes('hemoglobin') || normName.includes('hb')) {
            const parsed = parseFloat(rawVal.match(/[\d.]+/)?.[0] || '');
            if (!isNaN(parsed)) {
              groupedByDate[dateStr].hemoglobin = parsed;
            }
          } else {
            groupedByDate[dateStr].otherMetrics[m.metricName] = `${rawVal} ${m.unit}`.trim();
          }
        });

        aggregatedTrends = Object.values(groupedByDate);
      }
    } catch (dbError: any) {
      console.warn('[Prisma DB Query Metrics Warning]: Database query failed. Falling back to default records.', dbError?.message || dbError);
    }

    // Default historical trend records if database has no records yet
    if (aggregatedTrends.length === 0) {
      isMockFallback = true;
      aggregatedTrends = [
        { date: '2026-02-14', month: 'Feb', bloodPressure: '120/80', glucose: 98, hemoglobin: 14.2 },
        { date: '2026-03-14', month: 'Mar', bloodPressure: '122/81', glucose: 102, hemoglobin: 14.3 },
        { date: '2026-04-14', month: 'Apr', bloodPressure: '124/82', glucose: 105, hemoglobin: 14.5 },
        { date: '2026-05-14', month: 'May', bloodPressure: '125/82', glucose: 112, hemoglobin: 14.1 },
        { date: '2026-06-14', month: 'Jun', bloodPressure: '123/80', glucose: 110, hemoglobin: 14.4 },
        { date: '2026-07-14', month: 'Jul', bloodPressure: '125/82', glucose: 118, hemoglobin: 14.5 },
      ];
    }

    return NextResponse.json({
      success: true,
      patientId,
      totalRecords: aggregatedTrends.length,
      isMockFallback,
      trends: aggregatedTrends,
    });
  } catch (error: any) {
    console.error('[API Route Metrics Error]:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to fetch patient metrics.' },
      { status: 500 }
    );
  }
}
