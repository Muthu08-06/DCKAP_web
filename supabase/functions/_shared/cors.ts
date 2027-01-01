export function getCorsHeaders(req: Request): Record<string, string> {
  const allowedRaw = (Deno.env.get('ALLOWED_ORIGINS') || '').trim();
  const allowedList = allowedRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const requestOrigin = (req.headers.get('origin') || '').trim();

  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };

  // Fail closed: only emit Access-Control-Allow-Origin when explicitly allowlisted.
  if (allowedList.length > 0 && requestOrigin && allowedList.includes(requestOrigin)) {
    headers['Access-Control-Allow-Origin'] = requestOrigin;
  }

  return headers;
}

export function jsonResponse(
  body: unknown,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}
