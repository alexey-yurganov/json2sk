import { getNotes } from '$lib/api/client';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
  const notes = await getNotes();
  return { notes };
};