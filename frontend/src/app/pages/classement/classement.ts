import { Component, computed, inject, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { OeuvreService } from '../../core/services/oeuvre.service';
import { FiltresOeuvres, Genre, TypeOeuvre } from '../../core/models/oeuvre.model';
import { BarreFiltres } from '../../shared/components/barre-filtres/barre-filtres';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { EtoilesPipe } from '../../shared/pipes/etoiles.pipe';
import { LibellePipe } from '../../shared/pipes/libelle.pipe';

/**
 * Classement des œuvres par note moyenne : /classement?type=SERIE&genre=DRAME
 * Seules les œuvres avec au moins 3 avis sont classées (règle BF-07, appliquée par l'API).
 */
@Component({
  selector: 'app-classement',
  imports: [RouterLink, DecimalPipe, BarreFiltres, DureePipe, EtoilesPipe, LibellePipe],
  templateUrl: './classement.html',
  styleUrl: './classement.css',
})
export class Classement {
  private readonly oeuvreService = inject(OeuvreService);
  private readonly router = inject(Router);

  readonly type = input<TypeOeuvre | ''>();
  readonly genre = input<Genre | ''>();

  protected readonly filtres = computed<FiltresOeuvres>(() => ({ type: this.type() ?? '', genre: this.genre() ?? '' }));

  protected readonly lignes = rxResource({
    params: () => this.filtres(),
    stream: ({ params }) => this.oeuvreService.classement({ type: params.type, genre: params.genre, limit: 50 }),
  });

  protected appliquer(f: FiltresOeuvres): void {
    const queryParams: Record<string, string> = {};
    if (f.type) queryParams['type'] = f.type;
    if (f.genre) queryParams['genre'] = f.genre;
    this.router.navigate(['/classement'], { queryParams });
  }
}
