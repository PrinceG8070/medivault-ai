import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
const useSsl = connectionString && !connectionString.includes('localhost') && !connectionString.includes('127.0.0.1');

const pool = new pg.Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
});
const adapter = new PrismaPg(pool);

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;

export async function logAuditTrail(
  actorId: string,
  actorEmail: string,
  action: string,
  patientId?: string | null,
  ipAddress?: string | null,
  details?: Record<string, any> | null
) {
  try {
    await db.auditLog.create({
      data: {
        actorId,
        actorEmail,
        action,
        patientId,
        ipAddress,
        details: details ? JSON.stringify(details) : null,
      },
    });
  } catch (err) {
    console.error('[Audit Logging Failed]:', err);
  }
}
