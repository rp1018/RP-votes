import { getSupabaseAdmin, isAdminAuthorized, jsonResponse } from './_lib/supabase';

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  if (!isAdminAuthorized(request)) {
    return jsonResponse({ error: 'Unauthorized. Admin access required.' }, 401);
  }

  let body: { isOpen?: unknown };
  try {
    body = (await request.json()) as { isOpen?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  if (typeof body.isOpen !== 'boolean') {
    return jsonResponse({ error: 'isOpen must be a boolean.' }, 400);
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('voting_settings')
      .update({
        is_open: body.isOpen,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)
      .select('is_open, updated_at')
      .single();

    if (error) {
      return jsonResponse({ error: 'Failed to update voting status.' }, 500);
    }

    return jsonResponse({
      isOpen: data.is_open,
      updatedAt: data.updated_at,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server configuration error';
    return jsonResponse({ error: message }, 500);
  }
}
