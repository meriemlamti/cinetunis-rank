import { FormArray, FormControl, FormGroup } from '@angular/forms';
import {
  acteursUniquesValidator,
  anneeValideValidator,
  champsIdentiquesValidator,
  dureeOuEpisodesValidator,
  motDePasseFortValidator,
  urlValidator,
} from './validateurs';

/** Un validateur est une fonction : on lui donne un contrôle, il renvoie null (valide) ou des erreurs. */
describe('anneeValideValidator', () => {
  const valider = anneeValideValidator();
  const annee = new Date().getFullYear();

  it('accepte une année entre 1920 et aujourd\'hui', () => {
    expect(valider(new FormControl(1920))).toBeNull();
    expect(valider(new FormControl(2019))).toBeNull();
    expect(valider(new FormControl(annee))).toBeNull();
  });

  it('refuse une année trop ancienne, future ou non entière', () => {
    expect(valider(new FormControl(1900))).toEqual({ anneeInvalide: { min: 1920, max: annee } });
    expect(valider(new FormControl(annee + 1))).not.toBeNull();
    expect(valider(new FormControl(2019.5))).not.toBeNull();
  });

  it('laisse un champ vide à Validators.required', () => {
    expect(valider(new FormControl(null))).toBeNull();
  });
});

describe('dureeOuEpisodesValidator (validateur de groupe)', () => {
  const groupe = (type: string, dureeMinutes: number | null, nbEpisodes: number | null) =>
    new FormGroup({ type: new FormControl(type), dureeMinutes: new FormControl(dureeMinutes), nbEpisodes: new FormControl(nbEpisodes) });

  it('exige une durée pour un film', () => {
    expect(dureeOuEpisodesValidator(groupe('FILM', null, null))).toEqual({ dureeObligatoire: true });
    expect(dureeOuEpisodesValidator(groupe('FILM', 107, null))).toBeNull();
  });

  it("exige un nombre d'épisodes pour une série", () => {
    expect(dureeOuEpisodesValidator(groupe('SERIE', 107, null))).toEqual({ episodesObligatoires: true });
    expect(dureeOuEpisodesValidator(groupe('SERIE', null, 30))).toBeNull();
  });
});

describe('motDePasseFortValidator', () => {
  it('exige au moins une lettre et un chiffre', () => {
    expect(motDePasseFortValidator(new FormControl('Cinema2024'))).toBeNull();
    expect(motDePasseFortValidator(new FormControl('motdepasse'))).toEqual({ motDePasseFaible: true });
    expect(motDePasseFortValidator(new FormControl('12345678'))).toEqual({ motDePasseFaible: true });
  });
});

describe('champsIdentiquesValidator', () => {
  const valider = champsIdentiquesValidator('motDePasse', 'confirmation');
  const groupe = (a: string, b: string) => new FormGroup({ motDePasse: new FormControl(a), confirmation: new FormControl(b) });

  it('détecte une confirmation différente', () => {
    expect(valider(groupe('Cinema2024', 'Cinema2024'))).toBeNull();
    expect(valider(groupe('Cinema2024', 'Cinema2025'))).toEqual({ champsDifferents: true });
  });
});

describe('urlValidator', () => {
  it('accepte http et https, refuse le reste', () => {
    expect(urlValidator(new FormControl('https://image.tmdb.org/t/p/w342/a.jpg'))).toBeNull();
    expect(urlValidator(new FormControl(''))).toBeNull(); // champ facultatif
    expect(urlValidator(new FormControl('image.jpg'))).toEqual({ url: true });
    expect(urlValidator(new FormControl('javascript:alert(1)'))).toEqual({ url: true });
  });
});

describe('acteursUniquesValidator', () => {
  const ligne = (id: number | null) => new FormGroup({ personneId: new FormControl(id) });

  it('refuse deux fois la même personne dans la distribution', () => {
    expect(acteursUniquesValidator(new FormArray([ligne(1), ligne(2)]))).toBeNull();
    expect(acteursUniquesValidator(new FormArray([ligne(1), ligne(1)]))).toEqual({ acteurEnDouble: true });
    // Les lignes pas encore remplies ne comptent pas
    expect(acteursUniquesValidator(new FormArray([ligne(null), ligne(null)]))).toBeNull();
  });
});
