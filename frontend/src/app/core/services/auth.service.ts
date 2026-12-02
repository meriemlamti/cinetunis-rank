import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, of, tap } from 'rxjs';
import { API_URL } from '../api';
import { ConnexionInput, InscriptionInput, Profil, ReponseAuth, Utilisateur } from '../models/utilisateur.model';

const CLE_TOKEN = 'cinetunis.token';

/**
 * Gère la session de l'utilisateur.
 * L'état est stocké dans des Signals : tous les composants qui lisent utilisateur() ou estConnecte()
 * se mettent à jour tout seuls à la connexion et à la déconnexion (barre de navigation, boutons…).
 * Le token est gardé dans le localStorage pour rester connecté après un rechargement de la page (BF-18).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly url = `${API_URL}/auth`;

  private readonly _token = signal<string | null>(localStorage.getItem(CLE_TOKEN));
  private readonly _utilisateur = signal<Utilisateur | null>(null);

  /** Lecture seule depuis l'extérieur : seul ce service modifie la session */
  readonly token = this._token.asReadonly();
  readonly utilisateur = this._utilisateur.asReadonly();
  readonly estConnecte = computed(() => this._utilisateur() !== null);
  readonly estAdmin = computed(() => this._utilisateur()?.role === 'ADMIN');

  /** POST /api/auth/register : l'utilisateur est connecté dès son inscription */
  inscrire(data: InscriptionInput): Observable<ReponseAuth> {
    return this.http.post<ReponseAuth>(`${this.url}/register`, data).pipe(tap((r) => this.ouvrirSession(r)));
  }

  /** POST /api/auth/login */
  connecter(data: ConnexionInput): Observable<ReponseAuth> {
    return this.http.post<ReponseAuth>(`${this.url}/login`, data).pipe(tap((r) => this.ouvrirSession(r)));
  }

  /** GET /api/auth/me : profil complet avec mes avis */
  profil(): Observable<Profil> {
    return this.http.get<Profil>(`${this.url}/me`);
  }

  /**
   * Appelé au démarrage de l'application : si un token est enregistré, on vérifie auprès de l'API
   * qu'il est toujours valide et on récupère l'utilisateur. Sinon, on oublie le token.
   */
  restaurerSession(): Observable<unknown> {
    if (!this._token()) return of(null);
    return this.profil().pipe(
      tap((p) => this._utilisateur.set({ id: p.id, email: p.email, pseudo: p.pseudo, role: p.role, createdAt: p.createdAt })),
      catchError(() => {
        this.fermerSession();
        return of(null);
      }),
    );
  }

  /** BF-18 : déconnexion → on oublie le token et on revient à l'accueil */
  deconnecter(): void {
    this.fermerSession();
    this.router.navigateByUrl('/');
  }

  /** Utilisé par l'intercepteur d'erreurs quand l'API répond 401 (token expiré) */
  fermerSession(): void {
    localStorage.removeItem(CLE_TOKEN);
    this._token.set(null);
    this._utilisateur.set(null);
  }

  private ouvrirSession(r: ReponseAuth): void {
    localStorage.setItem(CLE_TOKEN, r.token);
    this._token.set(r.token);
    this._utilisateur.set(r.utilisateur);
  }
}
