import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period') || 'day'; // day, week, month

  try {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now);
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'day':
      default:
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
        break;
    }

    // Get viewing sessions
    const { data: sessions, error } = await supabase
      .from('viewing_sessions')
      .select('*')
      .gte('start_time', startDate.toISOString())
      .order('start_time', { ascending: false });

    if (error) throw error;

    // Calculate statistics
    const totalDuration = sessions?.reduce((sum, session) => sum + session.duration, 0) || 0;
    const totalMinutes = Math.floor(totalDuration / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;

    // Group by platform
    const byPlatform = sessions?.reduce((acc: any, session) => {
      if (!acc[session.platform]) {
        acc[session.platform] = { count: 0, duration: 0 };
      }
      acc[session.platform].count += 1;
      acc[session.platform].duration += session.duration;
      return acc;
    }, {}) || {};

    // Group by date for charts
    const byDate = sessions?.reduce((acc: any, session) => {
      const date = new Date(session.start_time).toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = 0;
      }
      acc[date] += session.duration;
      return acc;
    }, {}) || {};

    // Group by date and platform for stacked charts
    const byDateAndPlatform = sessions?.reduce((acc: any, session) => {
      const date = new Date(session.start_time).toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = {};
      }
      if (!acc[date][session.platform]) {
        acc[date][session.platform] = 0;
      }
      acc[date][session.platform] += session.duration;
      return acc;
    }, {}) || {};

    return NextResponse.json({
      period,
      totalDuration,
      totalMinutes,
      totalHours,
      remainingMinutes,
      sessionCount: sessions?.length || 0,
      byPlatform,
      byDate,
      byDateAndPlatform,
      sessions: sessions || []
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
