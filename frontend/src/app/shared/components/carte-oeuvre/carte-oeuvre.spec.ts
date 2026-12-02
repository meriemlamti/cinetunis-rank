import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CarteOeuvre, OeuvreCarte } from './carte-oeuvre';

const OEUVRE: OeuvreCarte = {
  id: 12,
  titre: 'Nouba',
  type: 'SERIE',
  annee: 2019,
  genre: 'DRAME',
  afficheUrl: 'https://image.tmdb.org/t/p/w342/nouba.jpg',
  noteMoyenne: 4.6,
};

/** Test du composant CarteOeuvre : il affiche ce qu'il reçoit par ses inputs. */
describe('CarteOeuvre (composant)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  async function creer(oeuvre: OeuvreCarte, legende: string | null = null) {
    const fixture = TestBed.createComponent(CarteOeuvre);
    // setInput : comme si un parent écrivait <app-carte-oeuvre [oeuvre]="..." [legende]="..." />
    fixture.componentRef.setInput('oeuvre', oeuvre);
    fixture.componentRef.setInput('legende', legende);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it("affiche le titre, l'année, le type en français et les étoiles", async () => {
    const html = await creer(OEUVRE);
    expect(html.querySelector('.infos strong')?.textContent).toBe('Nouba');
    expect(html.textContent).toContain('2019');
    expect(html.querySelector('.type')?.textContent).toBe('Série');
    expect(html.querySelector('.etoiles')?.textContent).toBe('★★★★½');
  });

  it("utilise l'affiche comme image de fond et pointe vers la fiche", async () => {
    const html = await creer(OEUVRE);
    const lien = html.querySelector('a.carte') as HTMLAnchorElement;
    expect(lien.style.backgroundImage).toContain('nouba.jpg');
    expect(lien.getAttribute('href')).toBe('/oeuvres/12');
    expect(html.querySelector('.titre-affiche')).toBeNull();
  });

  it("sans affiche : écrit le titre sur un dégradé de couleur", async () => {
    const html = await creer({ ...OEUVRE, afficheUrl: null });
    const lien = html.querySelector('a.carte') as HTMLAnchorElement;
    expect(html.querySelector('.titre-affiche')?.textContent).toContain('Nouba');
    expect(lien.style.backgroundImage).toContain('linear-gradient');
  });

  it('affiche la légende (personnage) quand elle est fournie', async () => {
    const html = await creer(OEUVRE, 'Tunis');
    expect(html.querySelector('.legende')?.textContent).toBe('Tunis');
  });
});
