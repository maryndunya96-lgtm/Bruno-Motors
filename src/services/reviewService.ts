import { supabase } from '@/lib/supabase';
import type { Review } from '@/types';

export async function listPublishedReviews(limit = 6): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as Review[];
}

export async function submitReview(input: {
  customerId: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const { error } = await supabase.from('reviews').insert({
    customer_id: input.customerId,
    rating: input.rating,
    comment: input.comment,
  });
  if (error) throw new Error(error.message);
}
