import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL, versParams } from '../api';
import { Page } from '../models/oeuvre.model';
import { Personne, PersonneDetail, RolePersonne } from '../models/personne.model';

/** Accès HTTP aux réalisateurs et acteurs. */
@Injectable({ providedIn: 'root' })
export class PersonneService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/personnes`;

  lister(filtres: { role?: RolePersonne; q?: string; page?: number; limit?: number } = {}): Observable<Page<Personne>> {
    return this.http.get<Page<Personne>>(this.url, { params: versParams(filtres) });
  }

  obtenir(id: number): Observable<PersonneDetail> {
    return this.http.get<PersonneDetail>(`${this.url}/${id}`);
  }
}
