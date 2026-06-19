import { PUBLIC_API_BASE_URL } from '$env/static/public';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${PUBLIC_API_BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new ApiError(res.status, text || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

/** Get all notes */
export async function getNotes(params?: {
  search?: string;
}): Promise<Note[]> {
  const _searchParams = new URLSearchParams();
  if (params?.search !== undefined) _searchParams.set('search', String(params.search));
  return apiFetch<Note[]>(`/notes` + (_searchParams.toString() ? '?' + _searchParams.toString() : ''));
}

/** Create a new note */
export async function createNote(body: { [key: string]: unknown }): Promise<Note> {
  return apiFetch<Note>(`/notes`, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' }
  });
}

/** Delete all notes */
export async function deleteAllNotes(): Promise<unknown> {
  return apiFetch<unknown>(`/notes`, {
    method: 'DELETE'
  });
}

/** Get a note by ID */
export async function getNoteById(params: {
  id: number;
}): Promise<Note> {
  return apiFetch<Note>(`/notes/${params.id}`);
}
