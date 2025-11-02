import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('daily_limits')
      .select('*')
      .order('platform');

    if (error) throw error;

    return NextResponse.json(data || []);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { platform, limit_minutes } = body;

    if (!platform || limit_minutes === undefined) {
      return NextResponse.json(
        { error: 'platform and limit_minutes are required' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('daily_limits')
      .update({
        limit_minutes,
        updated_at: new Date().toISOString()
      })
      .eq('platform', platform)
      .select();

    if (error) throw error;

    return NextResponse.json(data[0]);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
