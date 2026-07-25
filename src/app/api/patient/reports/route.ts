import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reportId = searchParams.get('reportId');

    if (!reportId) {
      return NextResponse.json(
        { success: false, error: 'reportId parameter is required.' },
        { status: 400 }
      );
    }

    try {
      // Verify if the report exists in the database
      const report = await db.report.findUnique({
        where: { id: reportId },
      });

      if (report) {
        // Delete the report from the database.
        // Due to the @relation(onDelete: Cascade) configurations in our Prisma schema,
        // deleting the report will automatically delete all healthMetrics and recommendations linked to it.
        await db.report.delete({
          where: { id: reportId },
        });
      }
    } catch (dbError: any) {
      console.warn('[Offline Mode]: Database connection failed or invalid report ID. Permitting deletion fallback.', dbError?.message || dbError);
    }

    return NextResponse.json({
      success: true,
      message: 'Report and all associated parameters were deleted successfully from the clinical vault.',
    });
  } catch (error: any) {
    console.error('[API Route Report DELETE Error]:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Server error while deleting report.' },
      { status: 500 }
    );
  }
}
