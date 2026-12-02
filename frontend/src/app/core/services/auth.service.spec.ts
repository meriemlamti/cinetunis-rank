import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

const UTILISATEUR = { id: 2, email: 'lina@exemple.tn', pseudo: 'Lina', role: 'USER' as const, createdAt: '2026-12-01' };

/** Test du service AuthService : la session est gardée dans des Signals et dans le localStorage. */
describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it("n'est pas connecté au départ", () => {
    expect(service.estConnecte()).toBe(false);
    expect(service.utilisateur()).toBeNull();
  });

  it('connecter() enregistre le token et met à jour les Signals', () => {
    service.connecter({ email: 'lina@exemple.tn', motDePasse: 'Cinema2024' }).subscribe();

    const req = http.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({ token: 'jwt-de-test', utilisateur: UTILISATEUR });

    expect(service.estConnecte()).toBe(true);
    expect(service.estAdmin()).toBe(false);
    expect(service.utilisateur()?.pseudo).toBe('Lina');
    expect(service.token()).toBe('jwt-de-test');
    expect(localStorage.getItem('cinetunis.token')).toBe('jwt-de-test');
  });

  it('estAdmin() est vrai pour un compte ADMIN', () => {
    service.connecter({ email: 'admin@cinetunis.test', motDePasse: 'x' }).subscribe();
    http.expectOne('/api/auth/login').flush({ token: 't', utilisateur: { ...UTILISATEUR, role: 'ADMIN' } });
    expect(service.estAdmin()).toBe(true);
  });

  it("reste déconnecté si l'API refuse la connexion (401)", () => {
    let statut = 0;
    service.connecter({ email: 'lina@exemple.tn', motDePasse: 'faux' }).subscribe({ error: (e) => (statut = e.status) });
    http.expectOne('/api/auth/login').flush({ message: 'Email ou mot de passe incorrect.' }, { status: 401, statusText: 'Unauthorized' });

    expect(statut).toBe(401);
    expect(service.estConnecte()).toBe(false);
    expect(localStorage.getItem('cinetunis.token')).toBeNull();
  });

  it('deconnecter() oublie le token et l\'utilisateur', () => {
    service.connecter({ email: 'lina@exemple.tn', motDePasse: 'Cinema2024' }).subscribe();
    http.expectOne('/api/auth/login').flush({ token: 'jwt-de-test', utilisateur: UTILISATEUR });

    service.deconnecter();

    expect(service.estConnecte()).toBe(false);
    expect(service.token()).toBeNull();
    expect(localStorage.getItem('cinetunis.token')).toBeNull();
  });
});

describe('AuthService.restaurerSession()', () => {
  it("oublie un token enregistré que l'API refuse (expiré ou falsifié)", () => {
    localStorage.setItem('cinetunis.token', 'token-expire');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const service = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpTestingController);

    service.restaurerSession().subscribe();
    http.expectOne('/api/auth/me').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(service.estConnecte()).toBe(false);
    expect(localStorage.getItem('cinetunis.token')).toBeNull();
    http.verify();
  });
});
