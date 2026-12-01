import { getSupabaseAdmin, isAdminAuthorized, jsonResponse } from './_lib/supabase';

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: 'Unauthorized. Admin access required.' }, 401);
  }

  try {
    const supabase = getSupabaseAdmin();

    const [{ data: votes, error: votesErr }, { data: settings, error: settingsErr }] = await Promise.all([
      supabase
        .from('votes')
        .select('id, voter_name, choice, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('voting_settings')
        .select('is_open, updated_at')
        .eq('id', 1)
        .single(),
    ]);

    if (votesErr || settingsErr) {
      return jsonResponse({ error: 'Failed to load admin voting records.' }, 500);
    }

    const list = votes ?? [];
    const totalVotes = list.length;
    const studioflowVotes = list.filter((v) => v.choice === 'studioflow').length;
    const freelanceVideoVotes = list.filter((v) => v.choice === 'freelance_video').length;

    const studioflowPercent = totalVotes > 0 ? Math.round((studioflowVotes / totalVotes) * 1000) / 10 : 0;
    const freelanceVideoPercent = totalVotes > 0 ? Math.round((freelanceVideoVotes / totalVotes) * 1000) / 10 : 0;

    return jsonResponse({
      totalVotes,
      studioflowVotes,
      freelanceVideoVotes,
      studioflowPercent,
      freelanceVideoPercent,
      isOpen: Boolean(settings?.is_open ?? true),
      settingsUpdatedAt: settings?.updated_at ?? null,
      records: list.map((v) => ({
        id: v.id,
        voterName: v.voter_name,
        choice: v.choice,
        createdAt: v.created_at,
      })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server configuration error';
    return jsonResponse({ error: message }, 500);
  }
}
