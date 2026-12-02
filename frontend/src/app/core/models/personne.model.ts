import { Genre, TypeOeuvre } from './oeuvre.model';

export type RolePersonne = 'REALISATEUR' | 'ACTEUR' | 'LES_DEUX';

/** Œuvre résumée dans une filmographie */
export interface OeuvreFilmographie {
  id: number;
  titre: string;
  type: TypeOeuvre;
  annee: number;
  genre: Genre;
  afficheUrl: string | null;
}

export interface Personne {
  id: number;
  prenom: string;
  nom: string;
  role: RolePersonne;
  dateNaissance: string | null;
  biographie: string | null;
  photoUrl: string | null;
}

export interface PersonneDetail extends Personne {
  filmographie: {
    realisations: OeuvreFilmographie[];
    roles: (OeuvreFilmographie & { personnage: string | null })[];
  };
}
