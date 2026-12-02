import { Component, input, output } from '@angular/core';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { FiltresOeuvres, GENRES, Genre, TypeOeuvre } from '../../../core/models/oeuvre.model';

/**
 * Barre de filtres (type, genre, année, tri).
 * Elle ne charge rien elle-même : à chaque changement, elle PRÉVIENT la page parente
 * avec l'@Output filtresChange, et c'est la page qui recharge les données.
 */
@Component({
  selector: 'app-barre-filtres',
  imports: [LibellePipe],
  templateUrl: './barre-filtres.html',
  styleUrl: './barre-filtres.css',
})
export class BarreFiltres {
  /** Valeurs actuelles des filtres (venant de la page parente) */
  readonly filtres = input<FiltresOeuvres>({});
  /** Afficher les filtres année et tri (oui dans le catalogue, non dans le classement) */
  readonly complet = input(true);
  /** Événement émis vers le parent avec les nouveaux filtres */
  readonly filtresChange = output<FiltresOeuvres>();

  protected readonly genres = GENRES;
  protected readonly types: TypeOeuvre[] = ['FILM', 'SERIE'];
  protected readonly annees = Array.from({ length: new Date().getFullYear() - 1959 }, (_, i) => new Date().getFullYear() - i);

  protected changer(cle: keyof FiltresOeuvres, valeur: string): void {
    const nouveau: FiltresOeuvres = { ...this.filtres(), page: 1 };
    if (cle === 'type') nouveau.type = valeur as TypeOeuvre | '';
    if (cle === 'genre') nouveau.genre = valeur as Genre | '';
    if (cle === 'annee') nouveau.annee = valeur ? Number(valeur) : null;
    if (cle === 'tri') nouveau.tri = valeur as FiltresOeuvres['tri'];
    this.filtresChange.emit(nouveau);
  }

  protected reinitialiser(): void {
    this.filtresChange.emit({ q: this.filtres().q, page: 1 });
  }
}
