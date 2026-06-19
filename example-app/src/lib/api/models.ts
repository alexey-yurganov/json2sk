export interface Note {
  id: number;
  title: string;
  body?: string;
  createdAt?: string;
}

export interface CreateNoteRequest {
  title: string;
  body?: string;
}
