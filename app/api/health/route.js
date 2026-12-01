import { NextResponse } from 'next/server';
import { getHealth } from '../../../lib/health.mjs';

// Har request pe fresh response (cache nahi)
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getHealth());
}
