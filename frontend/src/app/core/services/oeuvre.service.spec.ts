import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { OeuvreService } from './oeuvre.service';
import { OeuvreInput } from '../models/oeuvre.model';

/**
 * Test du service OeuvreService.
 * HttpTestingController remplace le vrai serveur : on vérifie QUELLE requête le service envoie
 * (méthode, URL, paramètres, corps), puis on lui renvoie une fausse réponse.
 */
describe('OeuvreService', () => {
  let service: OeuvreService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OeuvreService);
    http = TestBed.inject(HttpTestingController);
  });

  // Vérifie qu'aucune requête inattendue n'est restée sans réponse
  afterEach(() => http.verify());

  it('lister() envoie GET /api/oeuvres avec les filtres, sans les valeurs vides', () => {
    let total = 0;
    service.lister({ type: 'FILM', genre: '', q: 'olfa', annee: null, page: 2 }).subscribe((p) => (total = p.total));

    const req = http.expectOne((r) => r.url === '/api/oeuvres');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('type')).toBe('FILM');
    expect(req.request.params.get('q')).toBe('olfa');
    expect(req.request.params.get('page')).toBe('2');
    // Les filtres vides ne sont pas envoyés
    expect(req.request.params.has('genre')).toBe(false);
    expect(req.request.params.has('annee')).toBe(false);

    req.flush({ data: [], page: 2, limit: 12, total: 13, totalPages: 2 });
    expect(total).toBe(13);
  });

  it('obtenir() envoie GET /api/oeuvres/:id', () => {
    let titre = '';
    service.obtenir(5).subscribe((o) => (titre = o.titre));

    const req = http.expectOne('/api/oeuvres/5');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 5, titre: 'Hedi' });
    expect(titre).toBe('Hedi');
  });

  it('classement() envoie les filtres et la limite', () => {
    service.classement({ type: 'SERIE', limit: 10 }).subscribe();

    const req = http.expectOne((r) => r.url === '/api/oeuvres/classement');
    expect(req.request.params.get('type')).toBe('SERIE');
    expect(req.request.params.get('limit')).toBe('10');
    req.flush([]);
  });

  it('creer() envoie POST /api/oeuvres avec l\'œuvre dans le corps', () => {
    const oeuvre: OeuvreInput = {
      titre: 'Halfaouine', type: 'FILM', annee: 1990, genre: 'DRAME',
      synopsis: "Noura, douze ans, découvre le monde des adultes.", dureeMinutes: 98, realisateurId: 3, acteurs: [],
    };
    service.creer(oeuvre).subscribe();

    const req = http.expectOne('/api/oeuvres');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(oeuvre);
    req.flush({ id: 30, ...oeuvre }, { status: 201, statusText: 'Created' });
  });

  it('modifier() envoie PUT /api/oeuvres/:id', () => {
    service.modifier(7, { titre: 'Nouveau titre' } as OeuvreInput).subscribe();

    const req = http.expectOne('/api/oeuvres/7');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.titre).toBe('Nouveau titre');
    req.flush({});
  });

  it('supprimer() envoie DELETE /api/oeuvres/:id', () => {
    let termine = false;
    service.supprimer(7).subscribe(() => (termine = true));

    const req = http.expectOne('/api/oeuvres/7');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(termine).toBe(true);
  });

  it("transmet l'erreur 404 de l'API à l'appelant", () => {
    let statut = 0;
    service.obtenir(999).subscribe({ error: (e) => (statut = e.status) });

    http.expectOne('/api/oeuvres/999').flush({ message: 'Aucune œuvre' }, { status: 404, statusText: 'Not Found' });
    expect(statut).toBe(404);
  });
});
