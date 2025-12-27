import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';

const VISITOR_ID_KEY = 'anistream_visitor_id';

export function useUserTracking(channelId?: string) {
  const [totalRegistered, setTotalRegistered] = useState(0);
  const [liveViewers, setLiveViewers] = useState(0);
  const [channelViewers, setChannelViewers] = useState(0);
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    // 1. Visitor Tracking
    const trackVisitor = async () => {
      let visitorId = localStorage.getItem(VISITOR_ID_KEY);
      if (!visitorId) {
        visitorId = uuidv4();
        localStorage.setItem(VISITOR_ID_KEY, visitorId);
        await supabase.from('visitors').insert([{ id: visitorId }]);
      } else {
        await supabase.from('visitors').update({ last_seen: new Date().toISOString() }).eq('id', visitorId);
      }
    };

    trackVisitor();

    // 2. Fetch Global Stats (Total Users/Visitors)
    const fetchStats = async () => {
      const { count } = await supabase.from('visitors').select('*', { count: 'exact', head: true });
      setTotalRegistered(count || 0);

      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const createdAt = new Date(userData.user.created_at);
        const now = new Date();
        const isToday = createdAt.toDateString() === now.toDateString();
        setIsNewUser(isToday);
      }
    };

      fetchStats();

      // Real-time listener for new visitors
      const visitorsChannel = supabase
        .channel('visitors_count')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'visitors' },
          () => {
            fetchStats();
          }
        )
        .subscribe();


    // 3. Presence Logic
    const channel = supabase.channel('global_presence');
    
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const count = Object.keys(state).length;
        setLiveViewers(count);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ online_at: new Date().toISOString() });
        }
      });

    return () => {
      channel.unsubscribe();
    };
  }, []);

  // 4. Channel Specific Presence
  useEffect(() => {
    if (!channelId) return;

    const channel = supabase.channel(`channel_presence_${channelId}`);
    
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const count = Object.keys(state).length;
        setChannelViewers(count);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ watching_at: new Date().toISOString(), channel_id: channelId });
        }
      });

    return () => {
      channel.unsubscribe();
    };
  }, [channelId]);

  return { totalRegistered, liveViewers, channelViewers, isNewUser };
}
