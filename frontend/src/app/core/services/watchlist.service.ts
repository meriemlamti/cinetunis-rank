import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../api';
import { Oeuvre } from '../models/oeuvre.model';
import { AuthService } from './auth.service';

export interface ElementWatchlist {
  dateAjout: string;
  oeuvre: Oeuvre;
}

/**
 * Watchlist « Ma liste » (BF-19), gardée dans un Signal partagé par toute l'application :
 * le bouton « Ma liste » de la fiche, celui de l'accueil et la page /ma-liste
 * affichent toujours le même état, sans recharger.
 */
@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly url = `${API_URL}/watchlist`;

  private readonly _elements = signal<ElementWatchlist[]>([]);
  readonly elements = this._elements.asReadonly();
  readonly nombre = computed(() => this._elements().length);
  /** Ensemble des id présents : recherche instantanée pour savoir si une œuvre est dans la liste */
  private readonly ids = computed(() => new Set(this._elements().map((e) => e.oeuvre.id)));

  constructor() {
    // À chaque connexion on charge la liste de l'utilisateur ; à la déconnexion on la vide.
    effect(() => {
      if (this.auth.estConnecte()) this.charger().subscribe();
      else this._elements.set([]);
    });
  }

  contient(oeuvreId: number): boolean {
    return this.ids().has(oeuvreId);
  }

  /** GET /api/watchlist */
  charger(): Observable<ElementWatchlist[]> {
    return this.http.get<ElementWatchlist[]>(this.url).pipe(tap((liste) => this._elements.set(liste)));
  }

  /** POST /api/watchlist/:oeuvreId, puis on recharge pour avoir l'œuvre complète */
  ajouter(oeuvreId: number): Observable<unknown> {
    return this.http.post(`${this.url}/${oeuvreId}`, null).pipe(tap(() => this.charger().subscribe()));
  }

  /** DELETE /api/watchlist/:oeuvreId : on retire l'œuvre du Signal tout de suite */
  retirer(oeuvreId: number): Observable<void> {
    return this.http
      .delete<void>(`${this.url}/${oeuvreId}`)
      .pipe(tap(() => this._elements.update((liste) => liste.filter((e) => e.oeuvre.id !== oeuvreId))));
  }
}
