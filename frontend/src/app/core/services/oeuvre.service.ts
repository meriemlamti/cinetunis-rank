import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL, versParams } from '../api';
import { Avis } from '../models/avis.model';
import {
  FiltresOeuvres,
  LigneClassement,
  Oeuvre,
  OeuvreDetail,
  OeuvreInput,
  Page,
  TypeOeuvre,
  Genre,
} from '../models/oeuvre.model';

/**
 * Accès HTTP aux œuvres : CRUD complet + classement + avis d'une œuvre.
 * providedIn: 'root' → une seule instance pour toute l'application (singleton), injectée avec inject().
 */
@Injectable({ providedIn: 'root' })
export class OeuvreService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/oeuvres`;

  /** GET /api/oeuvres?type=…&genre=…&q=…&page=… */
  lister(filtres: FiltresOeuvres = {}): Observable<Page<Oeuvre>> {
    return this.http.get<Page<Oeuvre>>(this.url, { params: versParams(filtres) });
  }

  /** GET /api/oeuvres/classement */
  classement(filtres: { type?: TypeOeuvre | ''; genre?: Genre | ''; limit?: number } = {}): Observable<LigneClassement[]> {
    return this.http.get<LigneClassement[]>(`${this.url}/classement`, { params: versParams(filtres) });
  }

  /** GET /api/oeuvres/:id */
  obtenir(id: number): Observable<OeuvreDetail> {
    return this.http.get<OeuvreDetail>(`${this.url}/${id}`);
  }

  /** POST /api/oeuvres (ADMIN) */
  creer(oeuvre: OeuvreInput): Observable<OeuvreDetail> {
    return this.http.post<OeuvreDetail>(this.url, oeuvre);
  }

  /** PUT /api/oeuvres/:id (ADMIN) */
  modifier(id: number, oeuvre: OeuvreInput): Observable<OeuvreDetail> {
    return this.http.put<OeuvreDetail>(`${this.url}/${id}`, oeuvre);
  }

  /** DELETE /api/oeuvres/:id (ADMIN) */
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  /** GET /api/oeuvres/:id/avis */
  avis(id: number, page = 1, tri: 'recent' | 'note' = 'recent'): Observable<Page<Avis>> {
    return this.http.get<Page<Avis>>(`${this.url}/${id}/avis`, { params: versParams({ page, tri, limit: 6 }) });
  }
}
