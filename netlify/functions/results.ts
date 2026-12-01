import { getSupabaseAdmin, jsonResponse } from './_lib/supabase';

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.rpc('get_vote_summary');

    if (error) {
      return jsonResponse({ error: 'Failed to load voting results.' }, 500);
    }

    const totalVotes = Number(data?.total_votes ?? 0);
    const studioflowVotes = Number(data?.studioflow_votes ?? 0);
    const freelanceVideoVotes = Number(data?.freelance_video_votes ?? 0);
    const isOpen = Boolean(data?.is_open ?? true);

    const studioflowPercent = totalVotes > 0 ? Math.round((studioflowVotes / totalVotes) * 1000) / 10 : 0;
    const freelanceVideoPercent = totalVotes > 0 ? Math.round((freelanceVideoVotes / totalVotes) * 1000) / 10 : 0;

    return jsonResponse({
      totalVotes,
      studioflowVotes,
      freelanceVideoVotes,
      studioflowPercent,
      freelanceVideoPercent,
      isOpen,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server configuration error';
    return jsonResponse({ error: message }, 500);
  }
}
