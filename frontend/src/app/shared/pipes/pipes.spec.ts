import { DureePipe } from './duree.pipe';
import { EtoilesPipe } from './etoiles.pipe';
import { LibellePipe } from './libelle.pipe';

/** Un pipe est une simple classe : on la crée avec « new » et on appelle transform(). */
describe('EtoilesPipe', () => {
  const pipe = new EtoilesPipe();

  it('arrondit à la demi-étoile', () => {
    expect(pipe.transform(4.83)).toBe('★★★★★');
    expect(pipe.transform(4.6)).toBe('★★★★½');
    expect(pipe.transform(3.6)).toBe('★★★½☆');
    expect(pipe.transform(3.2)).toBe('★★★☆☆');
    expect(pipe.transform(1)).toBe('★☆☆☆☆');
  });

  it('reste entre 0 et 5 étoiles', () => {
    expect(pipe.transform(7)).toBe('★★★★★');
    expect(pipe.transform(-2)).toBe('☆☆☆☆☆');
  });

  it("indique qu'une œuvre sans avis n'est pas notée", () => {
    expect(pipe.transform(null)).toBe('Pas encore noté');
    expect(pipe.transform(undefined)).toBe('Pas encore noté');
  });
});

describe('DureePipe', () => {
  const pipe = new DureePipe();

  it('convertit des minutes en heures et minutes', () => {
    expect(pipe.transform(107)).toBe('1h47');
    expect(pipe.transform(93)).toBe('1h33');
    expect(pipe.transform(65)).toBe('1h05');
  });

  it('gère les heures pleines et les durées de moins d\'une heure', () => {
    expect(pipe.transform(120)).toBe('2h');
    expect(pipe.transform(45)).toBe('45 min');
  });

  it('renvoie une chaîne vide sans durée', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(0)).toBe('');
  });
});

describe('LibellePipe', () => {
  const pipe = new LibellePipe();

  it('traduit les valeurs de l\'API en français', () => {
    expect(pipe.transform('SERIE')).toBe('Série');
    expect(pipe.transform('COMEDIE')).toBe('Comédie');
    expect(pipe.transform('REALISATEUR')).toBe('Réalisation');
  });

  it('laisse une valeur inconnue telle quelle', () => {
    expect(pipe.transform('INCONNU')).toBe('INCONNU');
    expect(pipe.transform(null)).toBe('');
  });
});
