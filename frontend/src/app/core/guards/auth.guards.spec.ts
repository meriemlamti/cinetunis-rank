import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { adminGuard, authGuard } from './auth.guards';
import { AuthService } from '../services/auth.service';

/** Test des guards : on les exécute dans le contexte d'injection d'Angular et on regarde ce qu'ils renvoient. */
describe('Guards', () => {
  let router: Router;
  const etat = { url: '/profil' } as RouterStateSnapshot;
  const route = {} as ActivatedRouteSnapshot;

  /** Simule une connexion avec le rôle demandé */
  function connecter(role: 'USER' | 'ADMIN') {
    TestBed.inject(AuthService).connecter({ email: 'x@x.tn', motDePasse: 'x' }).subscribe();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/auth/login')
      .flush({ token: 't', utilisateur: { id: 1, email: 'x@x.tn', pseudo: 'X', role, createdAt: '' } });
  }

  const executer = (guard: typeof authGuard) => TestBed.runInInjectionContext(() => guard(route, etat));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    router = TestBed.inject(Router);
  });

  it('authGuard redirige vers /connexion?retour=… si on n\'est pas connecté', () => {
    const resultat = executer(authGuard) as UrlTree;
    expect(router.serializeUrl(resultat)).toBe('/connexion?retour=%2Fprofil');
  });

  it('authGuard laisse passer un utilisateur connecté', () => {
    connecter('USER');
    expect(executer(authGuard)).toBe(true);
  });

  it("adminGuard renvoie un USER vers l'accueil", () => {
    connecter('USER');
    const resultat = executer(adminGuard) as UrlTree;
    expect(router.serializeUrl(resultat)).toBe('/');
  });

  it('adminGuard laisse passer un ADMIN', () => {
    connecter('ADMIN');
    expect(executer(adminGuard)).toBe(true);
  });
});
