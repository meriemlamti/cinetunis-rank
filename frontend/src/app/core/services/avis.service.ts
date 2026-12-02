import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from '../api';
import { Avis } from '../models/avis.model';
import { AuthService } from './auth.service';

export interface AvisInput {
  note: number;
  commentaire: string;
}

/** Mon avis sur une œuvre (tel que renvoyé par /api/auth/me) */
export interface MonAvis {
  id: number;
  note: number;
  commentaire: string;
}

/** Publier, modifier et supprimer des avis (BF-08 à BF-11). La lecture se fait via OeuvreService.avis(). */
@Injectable({ providedIn: 'root' })
export class AvisService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  /** POST /api/oeuvres/:id/avis : l'auteur est l'utilisateur du token (ajouté par l'intercepteur) */
  publier(oeuvreId: number, avis: AvisInput): Observable<Avis> {
    return this.http.post<Avis>(`${API_URL}/oeuvres/${oeuvreId}/avis`, avis);
  }

  /** PUT /api/avis/:id : seul l'auteur peut modifier */
  modifier(id: number, avis: AvisInput): Observable<Avis> {
    return this.http.put<Avis>(`${API_URL}/avis/${id}`, avis);
  }

  /** DELETE /api/avis/:id : l'auteur, ou un admin (modération) */
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/avis/${id}`);
  }

  /** Mon avis sur cette œuvre, ou null si je n'en ai pas encore donné (un seul avis par œuvre, BF-09) */
  monAvis(oeuvreId: number): Observable<MonAvis | null> {
    return this.auth.profil().pipe(
      map((p) => {
        const a = p.avis.find((x) => x.oeuvre.id === oeuvreId);
        return a ? { id: a.id, note: a.note, commentaire: a.commentaire } : null;
      }),
    );
  }
}
