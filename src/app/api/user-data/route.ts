import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('user_id');

  if (!userId) {
    return NextResponse.json(
      { success: false, error: 'user_id is required' },
      { status: 400 }
    );
  }

  const { data: user } = await supabase
    .from('visitors')
    .select('id')
    .eq('id', userId)
    .single();

  if (!user) {
    return NextResponse.json(
      { success: false, error: 'Invalid user_id' },
      { status: 401 }
    );
  }

  const { data: lastPlayed } = await supabase
    .from('user_history')
    .select('content_id, title, poster, last_pos, watched_at')
    .eq('user_id', userId)
    .order('watched_at', { ascending: false })
    .limit(5);

  const { data: favorites } = await supabase
    .from('user_favorites')
    .select('content_id, title, poster, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  const { data: recommended } = await supabase
    .from('trending_content')
    .select('content_id, title, poster, views')
    .order('views', { ascending: false })
    .limit(10);

  return NextResponse.json({
    success: true,
    user_id: userId,
    last_played: (lastPlayed || []).map(item => ({
      id: item.content_id,
      title: item.title,
      poster: item.poster,
      last_pos: item.last_pos
    })),
    favorites: (favorites || []).map(item => ({
      id: item.content_id,
      title: item.title,
      poster: item.poster
    })),
    recommended: (recommended || []).map(item => ({
      id: item.content_id,
      title: item.title,
      poster: item.poster
    }))
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { user_id, action, content } = body;

  if (!user_id || !action || !content) {
    return NextResponse.json(
      { success: false, error: 'user_id, action, and content are required' },
      { status: 400 }
    );
  }

  const { data: user } = await supabase
    .from('visitors')
    .select('id')
    .eq('id', user_id)
    .single();

  if (!user) {
    return NextResponse.json(
      { success: false, error: 'Invalid user_id' },
      { status: 401 }
    );
  }

  if (action === 'add_history') {
    const { error } = await supabase.from('user_history').upsert(
      {
        id: `${user_id}_${content.id}`,
        user_id: user_id,
        content_id: content.id,
        title: content.title,
        poster: content.poster || null,
        last_pos: content.last_pos || 0,
        watched_at: new Date().toISOString()
      },
      { onConflict: 'id' }
    );

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'History updated' });
  }

  if (action === 'add_favorite') {
    const { error } = await supabase.from('user_favorites').upsert(
      {
        id: `${user_id}_${content.id}`,
        user_id: user_id,
        content_id: content.id,
        title: content.title,
        poster: content.poster || null,
        created_at: new Date().toISOString()
      },
      { onConflict: 'id' }
    );

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Added to favorites' });
  }

  if (action === 'remove_favorite') {
    const { error } = await supabase
      .from('user_favorites')
      .delete()
      .eq('user_id', user_id)
      .eq('content_id', content.id);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Removed from favorites' });
  }

  return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
}
