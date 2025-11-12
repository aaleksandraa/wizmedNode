import api from './api';

export interface Recenzija {
  id: number;
  user_id: number;
  termin_id: number;
  recenziran_type: string;
  recenziran_id: number;
  ocjena: number;
  komentar?: string;
  odgovor?: string;
  odgovor_datum?: string;
  created_at: string;
  updated_at: string;
  user: {
    id: number;
    ime: string;
    prezime: string;
  };
}

export interface CreateRecenzijaData {
  termin_id: number;
  recenziran_type: string;
  recenziran_id: number;
  ocjena: number;
  komentar?: string;
}

export interface UpdateRecenzijaData {
  ocjena: number;
  komentar?: string;
}

export const reviewsAPI = {
  getByDoktor: (doktorId: number) => 
    api.get<Recenzija[]>(`/recenzije/doktor/${doktorId}`),
  
  getByKlinika: (klinikaId: number) => 
    api.get<Recenzija[]>(`/recenzije/klinika/${klinikaId}`),
  
  create: (data: CreateRecenzijaData) => 
    api.post<Recenzija>('/recenzije', data),
  
  update: (id: number, data: UpdateRecenzijaData) => 
    api.put<Recenzija>(`/recenzije/${id}`, data),
  
  delete: (id: number) => 
    api.delete(`/recenzije/${id}`),
  
  addResponse: (id: number, odgovor: string) => 
    api.post<Recenzija>(`/recenzije/${id}/odgovor`, { odgovor }),
  
  canReview: (terminId: number) => 
    api.get<{ can_review: boolean; reason?: string; recenzija_id?: number }>(`/recenzije/termin/${terminId}/can-review`),
};

