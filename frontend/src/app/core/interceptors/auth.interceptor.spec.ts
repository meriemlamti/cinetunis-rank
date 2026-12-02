import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';

/** Test de l'intercepteur : le token est ajouté aux requêtes vers NOTRE API, et seulement à elles. */
describe('authInterceptor', () => {
  let http: HttpClient;
  let controleur: HttpTestingController;

  function configurer() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpClient);
    controleur = TestBed.inject(HttpTestingController);
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => controleur.verify());

  it('ajoute « Authorization: Bearer <token> » aux requêtes /api quand on est connecté', () => {
    localStorage.setItem('cinetunis.token', 'jwt-de-test');
    configurer();

    http.get('/api/watchlist').subscribe();

    const req = controleur.expectOne('/api/watchlist');
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-de-test');
    req.flush([]);
  });

  it("n'ajoute pas de header quand on n'est pas connecté", () => {
    configurer();

    http.get('/api/oeuvres').subscribe();

    const req = controleur.expectOne('/api/oeuvres');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it("n'envoie jamais le token à un autre site", () => {
    localStorage.setItem('cinetunis.token', 'jwt-de-test');
    configurer();

    http.get('https://image.tmdb.org/t/p/w342/affiche.jpg').subscribe();

    const req = controleur.expectOne('https://image.tmdb.org/t/p/w342/affiche.jpg');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush(null);
  });
});
