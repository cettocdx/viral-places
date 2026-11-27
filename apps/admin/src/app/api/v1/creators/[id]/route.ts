import { z } from 'zod';
import { ApiError, ok, parseOr422, route } from '@/lib/http';
import { anonClient } from '@/lib/supabase';
import { loadCreatorDetail } from '@/lib/creator-detail';

// Supabase (Frankfurt) yanında çalış: ABD bölgesinde her sorgu Atlantik'i geçiyordu (29.10.2026).
export const preferredRegion = 'fra1';

const Params = z.object({ id: z.string().uuid() });

export const GET = route<{ params: Promise<{ id: string }> }>(async (_req, ctx, requestId) => {
  const { id } = parseOr422(Params, await ctx.params);
  const body = await loadCreatorDetail(anonClient(), id, requestId);
  if (!body) throw new ApiError(404, 'NOT_FOUND', 'Creator not found');
  return ok(body, requestId, { cache: 'public' });
});
