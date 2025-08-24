// API Route for Database Statistics
// Server-side endpoint that uses Prisma safely

import { NextRequest, NextResponse } from 'next/server';
import { DatabaseStatsService } from '@/services/databaseStatsService';

export async function GET(request: NextRequest) {
  try {
    // Get database stats using server-side method
    const stats = await DatabaseStatsService.getServerStats();
    
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Database stats API error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch database statistics',
        message: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}
