import { getSupabaseAdmin, isAdminAuthorized, jsonResponse, sanitizeCsvCell } from './_lib/supabase';

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: 'Unauthorized. Admin access required.' }, 401);
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('votes')
      .select('id, voter_name, choice, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return jsonResponse({ error: 'Failed to export voting records.' }, 500);
    }

    const header = ['Vote ID', 'Voter Name', 'Selected Product', 'Timestamp (ISO)'];
    const rows = (data ?? []).map((row) => [
      sanitizeCsvCell(row.id),
      sanitizeCsvCell(row.voter_name),
      sanitizeCsvCell(row.choice === 'studioflow' ? 'StudioFlow' : 'Freelance Video Platform'),
      sanitizeCsvCell(row.created_at),
    ]);

    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const filename = `rp-project-votes-${new Date().toISOString().slice(0, 10)}.csv`;

    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server configuration error';
    return jsonResponse({ error: message }, 500);
  }
}
