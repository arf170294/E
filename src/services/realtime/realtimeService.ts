import { supabase } from '../../lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

export class RealtimeService {
  private channels: Map<string, RealtimeChannel> = new Map();

  subscribeToTable(table: string, callback: (payload: any) => void) {
    const channelName = `table-db-changes-${table}`;
    if (this.channels.has(channelName)) return this.channels.get(channelName);

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: table },
        (payload) => callback(payload)
      )
      .subscribe();

    this.channels.set(channelName, channel);
    return channel;
  }

  subscribeToProject(projectId: string, callback: (payload: any) => void) {
    const channelName = `project-${projectId}`;
    if (this.channels.has(channelName)) return this.channels.get(channelName);

    const channel = supabase
      .channel(channelName)
      .on('broadcast', { event: 'cursor-move' }, (payload) => callback(payload))
      .subscribe();

    this.channels.set(channelName, channel);
    return channel;
  }

  unsubscribe(channelName: string) {
    const channel = this.channels.get(channelName);
    if (channel) {
      supabase.removeChannel(channel);
      this.channels.delete(channelName);
    }
  }

  broadcast(channelName: string, event: string, payload: any) {
    const channel = this.channels.get(channelName);
    if (channel) {
      channel.send({
        type: 'broadcast',
        event,
        payload,
      });
    }
  }
}

export const realtimeService = new RealtimeService();
