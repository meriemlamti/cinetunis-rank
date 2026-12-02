import { Pipe, PipeTransform } from '@angular/core';

const LIBELLES: Record<string, string> = {
  FILM: 'Film',
  SERIE: 'Série',
  DRAME: 'Drame',
  COMEDIE: 'Comédie',
  HISTORIQUE: 'Historique',
  DOCUMENTAIRE: 'Documentaire',
  THRILLER: 'Thriller',
  ROMANCE: 'Romance',
  AUTRE: 'Autre',
  REALISATEUR: 'Réalisation',
  ACTEUR: 'Interprétation',
  LES_DEUX: 'Réalisation et interprétation',
};

/** Affiche les valeurs techniques de l'API en français : {{ 'COMEDIE' | libelle }} → "Comédie" */
@Pipe({ name: 'libelle' })
export class LibellePipe implements PipeTransform {
  transform(valeur: string | null | undefined): string {
    return valeur ? (LIBELLES[valeur] ?? valeur) : '';
  }
}
