import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { OeuvreService } from '../../core/services/oeuvre.service';
import { FiltresOeuvres, Genre, TypeOeuvre } from '../../core/models/oeuvre.model';
import { BarreFiltres } from '../../shared/components/barre-filtres/barre-filtres';
import { CarteOeuvre } from '../../shared/components/carte-oeuvre/carte-oeuvre';

/** Transforme un paramètre d'URL vide en undefined (au lieu de NaN) */
const nombreOuRien = (v: unknown) => (v === undefined || v === null || v === '' ? undefined : numberAttribute(v));

/**
 * Catalogue filtrable : /catalogue?type=FILM&genre=DRAME&q=…&page=2
 * Les filtres vivent dans l'URL : la page est partageable et le bouton « précédent » du navigateur fonctionne.
 * Grâce à withComponentInputBinding(), chaque paramètre d'URL arrive dans l'input() du même nom.
 */
@Component({
  selector: 'app-catalogue',
  imports: [BarreFiltres, CarteOeuvre],
  templateUrl: './catalogue.html',
  styleUrl: './catalogue.css',
})
export class Catalogue {
  private readonly oeuvreService = inject(OeuvreService);
  private readonly router = inject(Router);

  // Paramètres d'URL (?type=…)
  readonly type = input<TypeOeuvre | ''>();
  readonly genre = input<Genre | ''>();
  readonly annee = input(undefined, { transform: nombreOuRien });
  readonly q = input<string>();
  readonly tri = input<FiltresOeuvres['tri']>();
  readonly page = input(1, { transform: (v: unknown) => nombreOuRien(v) ?? 1 });

  /** Signal calculé : se met à jour tout seul quand un paramètre d'URL change */
  protected readonly filtres = computed<FiltresOeuvres>(() => ({
    type: this.type() ?? '',
    genre: this.genre() ?? '',
    annee: this.annee() ?? null,
    q: this.q() ?? '',
    tri: this.tri() ?? 'titre',
    page: this.page(),
    limit: 24,
  }));

  /** Rechargé automatiquement à chaque changement de filtres() */
  protected readonly resultats = rxResource({
    params: () => this.filtres(),
    stream: ({ params }) => this.oeuvreService.lister(params),
  });

  protected readonly titre = computed(() => {
    const t = this.type();
    return t === 'FILM' ? 'Films' : t === 'SERIE' ? 'Séries' : 'Catalogue';
  });

  /** Reçu de la barre de filtres (@Output) : on met à jour l'URL, ce qui recharge la liste */
  protected appliquer(filtres: FiltresOeuvres): void {
    const { limit: _limit, ...reste } = filtres;
    const queryParams = Object.fromEntries(
      Object.entries(reste).filter(([cle, v]) => v !== '' && v !== null && v !== undefined && !(cle === 'page' && v === 1) && !(cle === 'tri' && v === 'titre')),
    );
    this.router.navigate(['/catalogue'], { queryParams });
  }

  protected allerPage(page: number): void {
    this.appliquer({ ...this.filtres(), page });
    window.scrollTo({ top: 0 });
  }
}
