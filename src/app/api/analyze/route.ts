import { NextResponse } from 'next/server';
import { z } from 'zod';
import { analyzeRequestSchema } from '@/lib/validations';
import { analyzeMedicalDocumentWithGemini } from '@/lib/gemini';
import { db, logAuditTrail } from '@/lib/db';

const multipartSchema = z.object({
  patientId: z.string().min(1, 'Patient ID is required'),
  patientName: z.string().optional().default('Patient'),
});

export async function POST(req: Request) {
  try {
    let patientId = '';
    let patientName = '';
    let fileName = '';
    let fileType = '';
    let fileBuffer: Buffer | null = null;

    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File | null;
      const pid = formData.get('patientId') as string | null;
      const pname = formData.get('patientName') as string | null;

      if (!file) {
        return NextResponse.json(
          { success: false, error: 'No file uploaded in the request.' },
          { status: 400 }
        );
      }

      const parseResult = multipartSchema.safeParse({ patientId: pid, patientName: pname });
      if (!parseResult.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Request validation failed.',
            details: parseResult.error.flatten().fieldErrors,
          },
          { status: 400 }
        );
      }

      patientId = parseResult.data.patientId;
      patientName = parseResult.data.patientName;
      fileName = file.name;
      fileType = file.type || 'application/pdf';

      const arrayBuffer = await file.arrayBuffer();
      fileBuffer = Buffer.from(arrayBuffer);
    } else if (contentType.includes('application/json')) {
      const body = await req.json().catch(() => ({}));
      const parseResult = analyzeRequestSchema.safeParse(body);

      if (!parseResult.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Request validation failed.',
            details: parseResult.error.flatten().fieldErrors,
          },
          { status: 400 }
        );
      }

      patientId = parseResult.data.patientId;
      fileName = parseResult.data.fileName || 'lab_report.pdf';
      fileType = parseResult.data.fileType || 'application/pdf';

      const base64Data = parseResult.data.fileData.includes(',')
        ? parseResult.data.fileData.split(',')[1]
        : parseResult.data.fileData;

      fileBuffer = Buffer.from(base64Data, 'base64');
    } else {
      return NextResponse.json(
        { success: false, error: 'Unsupported Content-Type header. Use multipart/form-data or application/json.' },
        { status: 415 }
      );
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      return NextResponse.json(
        { success: false, error: 'File content is empty or unreadable.' },
        { status: 400 }
      );
    }

    // Call refined Gemini Vision OCR & Analysis
    const aiResult = await analyzeMedicalDocumentWithGemini(fileBuffer, fileType, fileName);

    // If report validation failed, return immediately before writing to database
    if (aiResult.isMedicalReport === false) {
      return NextResponse.json({
        success: true,
        data: {
          isMedicalReport: false,
          qualityErrorMsg: aiResult.qualityErrorMsg || 'The uploaded file is not recognized as a valid medical report.',
        },
      });
    }

    if (aiResult.isBlurry === true) {
      return NextResponse.json({
        success: true,
        data: {
          isMedicalReport: true,
          isBlurry: true,
          qualityErrorMsg: aiResult.qualityErrorMsg || 'The document image is too blurry to extract parameters.',
        },
      });
    }

    // Write to Supabase Database (with offline connection fallback)
    let finalReportId = `rep_${Math.random().toString(36).substring(2, 9)}`;
    let finalReportCreatedAt = new Date();
    let finalPatientName = patientName || 'Patient';
    let dbSuccess = false;

    try {
      let user = await db.user.findUnique({
        where: { patientId },
      });

      if (!user) {
        // Find default or placeholder user
        user = await db.user.findFirst({
          where: { email: 'alex.morgan@medivault.io' },
        });

        if (!user) {
          user = await db.user.create({
            data: {
              name: patientName,
              email: `patient_${Date.now()}@medivault.io`,
              role: 'PATIENT',
              patientId: patientId,
            },
          });
        } else {
          patientId = user.patientId || patientId;
        }
      }
      
      finalPatientName = user.name;

      // Create Report, HealthMetrics, and Recommendations in database
      const report = await db.report.create({
        data: {
          patientId: user.patientId!,
          originalFileName: fileName,
          rawSummary: aiResult.summary,
          status: 'COMPLETED',
          reportTitle: fileName.replace(/\.[^/.]+$/, '').replace(/_/g, ' '),
          reportCategory: 'Lab Report',
          labName: 'Quest Diagnostics Clinical Lab',
          healthMetrics: {
            create: aiResult.metrics.map((m) => ({
              patientId: user.patientId!,
              metricName: m.name,
              value: m.value,
              unit: m.unit,
              status: m.status === 'HIGH' || m.status === 'ALERT' ? 'ALERT' : m.status === 'LOW' || m.status === 'ATTENTION' ? 'ATTENTION' : 'NORMAL',
              referenceRange: m.referenceRange,
              explanation: m.explanation || '',
            })),
          },
          recommendations: {
            create: aiResult.recommendations.map((r) => {
              if (typeof r === 'object' && r !== null) {
                return {
                  category: r.category || 'LIFESTYLE',
                  title: r.title || 'Recommendation',
                  description: r.description || '',
                };
              }
              return {
                category: 'LIFESTYLE',
                title: 'Health Tip',
                description: String(r),
              };
            }),
          },
        },
      });

      finalReportId = report.id;
      finalReportCreatedAt = report.createdAt;
      dbSuccess = true;
    } catch (dbErr) {
      console.warn('[Offline Mode]: Database connection failed. Running in static offline mode with AI extraction.', dbErr);
    }

    // Format Response Payload for immediate client rendering
    const responsePayload = {
      reportId: finalReportId,
      summary: aiResult.summary,
      isMedicalReport: true,
      isBlurry: false,
      qualityErrorMsg: '',
      reportDate: finalReportCreatedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      patientName: finalPatientName,
      labName: 'Quest Diagnostics Clinical Lab',
      reportCategory: 'Blood & Metabolic Panel',
      normalParameters: aiResult.metrics
        .filter((m) => m.status === 'NORMAL')
        .map((m, idx) => ({
          id: `param_norm_${idx}`,
          name: m.name,
          value: m.value,
          unit: m.unit,
          referenceRange: m.referenceRange,
          status: 'NORMAL',
          explanation: m.explanation || 'Operating within optimal target bounds.',
        })),
      flaggedParameters: aiResult.metrics
        .filter((m) => m.status !== 'NORMAL')
        .map((m, idx) => ({
          id: `param_flag_${idx}`,
          name: m.name,
          value: m.value,
          unit: m.unit,
          referenceRange: m.referenceRange,
          status: m.status === 'HIGH' || m.status === 'ALERT' ? 'ALERT' : 'WARNING',
          explanation: m.explanation || 'Exceeds standard reference limits.',
        })),
      recommendations: aiResult.recommendations.map((r, idx) => {
        if (typeof r === 'object' && r !== null) {
          return {
            id: `rec_${idx}`,
            category: r.category || 'LIFESTYLE',
            title: r.title || 'Recommendation',
            description: r.description || '',
          };
        }
        return {
          id: `rec_${idx}`,
          category: 'LIFESTYLE',
          title: 'Health Tip',
          description: String(r),
        };
      }),
    };

    // Log HIPAA audit trail
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    await logAuditTrail(
      patientId || 'usr_patient_portal',
      `patient_${patientId}@medivault.io`,
      'UPLOAD_REPORT',
      patientId,
      ip,
      { fileName, fileType, offline: !dbSuccess }
    );

    return NextResponse.json({
      success: true,
      reportId: finalReportId,
      offline: !dbSuccess,
      data: responsePayload,
    });
  } catch (error: any) {
    console.error('[API Route Analyze Error]:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Server error processing medical document.' },
      { status: 500 }
    );
  }
}
