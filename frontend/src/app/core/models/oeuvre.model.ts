/** Types qui décrivent exactement les réponses JSON de l'API (voir Swagger). */

export type TypeOeuvre = 'FILM' | 'SERIE';
export type Genre = 'DRAME' | 'COMEDIE' | 'HISTORIQUE' | 'DOCUMENTAIRE' | 'THRILLER' | 'ROMANCE' | 'AUTRE';

export const GENRES: Genre[] = ['DRAME', 'COMEDIE', 'HISTORIQUE', 'DOCUMENTAIRE', 'THRILLER', 'ROMANCE', 'AUTRE'];

export interface PersonneResume {
  id: number;
  prenom: string;
  nom: string;
  photoUrl: string | null;
}

/** Œuvre telle qu'elle apparaît dans les listes */
export interface Oeuvre {
  id: number;
  titre: string;
  titreOriginal: string | null;
  type: TypeOeuvre;
  annee: number;
  genre: Genre;
  synopsis: string;
  dureeMinutes: number | null;
  nbEpisodes: number | null;
  afficheUrl: string | null;
  imageFondUrl: string | null;
  realisateurId: number;
  realisateur: PersonneResume;
  noteMoyenne: number | null;
  nbAvis: number;
}

/** Fiche complète : distribution et répartition des notes en plus */
export interface OeuvreDetail extends Oeuvre {
  repartition: Record<'1' | '2' | '3' | '4' | '5', number>;
  acteurs: (PersonneResume & { personnage: string | null })[];
}

export interface Page<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface LigneClassement {
  rang: number;
  noteMoyenne: number;
  nbAvis: number;
  oeuvre: Oeuvre;
}

/** Filtres envoyés en paramètres d'URL (?type=FILM&genre=DRAME…) */
export interface FiltresOeuvres {
  type?: TypeOeuvre | '';
  genre?: Genre | '';
  annee?: number | null;
  q?: string;
  tri?: 'titre' | 'annee' | 'recent';
  page?: number;
  limit?: number;
}

/** Corps de POST / PUT /api/oeuvres (utilisé par l'espace admin) */
export interface OeuvreInput {
  titre: string;
  titreOriginal?: string | null;
  type: TypeOeuvre;
  annee: number;
  genre: Genre;
  synopsis: string;
  dureeMinutes?: number | null;
  nbEpisodes?: number | null;
  afficheUrl?: string | null;
  imageFondUrl?: string | null;
  realisateurId: number;
  acteurs: { personneId: number; personnage?: string | null }[];
}
