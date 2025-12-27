import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const deviceId = searchParams.get('device_id');

  if (!deviceId) {
    const newUserId = uuidv4();
    
    await supabase.from('visitors').upsert(
      { id: newUserId, last_seen: new Date().toISOString() },
      { onConflict: 'id' }
    );

    return NextResponse.json({
      success: true,
      user_id: newUserId,
      is_new: true,
      message: 'New user created. Save this user_id on your device.'
    });
  }

  const { data: existingUser } = await supabase
    .from('visitors')
    .select('id, created_at, last_seen')
    .eq('id', deviceId)
    .single();

  if (existingUser) {
    await supabase
      .from('visitors')
      .update({ last_seen: new Date().toISOString() })
      .eq('id', deviceId);

    return NextResponse.json({
      success: true,
      user_id: existingUser.id,
      is_new: false,
      created_at: existingUser.created_at,
      last_seen: new Date().toISOString()
    });
  }

  await supabase.from('visitors').upsert(
    { id: deviceId, last_seen: new Date().toISOString() },
    { onConflict: 'id' }
  );

  return NextResponse.json({
    success: true,
    user_id: deviceId,
    is_new: true,
    message: 'User registered with provided device_id.'
  });
}
