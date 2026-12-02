import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { valeurSure } from '../../core/resource';
import { forkJoin, map } from 'rxjs';
import { OeuvreService } from '../../core/services/oeuvre.service';
import { RangeeOeuvres } from '../../shared/components/rangee-oeuvres/rangee-oeuvres';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { LibellePipe } from '../../shared/pipes/libelle.pipe';

/**
 * Page d'accueil : grande bannière (n°1 du classement) puis rangées d'œuvres.
 * Toutes les rangées sont chargées en parallèle avec forkJoin.
 */
@Component({
  selector: 'app-accueil',
  imports: [RangeeOeuvres, RouterLink, DecimalPipe, DureePipe, LibellePipe],
  templateUrl: './accueil.html',
  styleUrl: './accueil.css',
})
export class Accueil {
  private readonly oeuvreService = inject(OeuvreService);

  /** rxResource : appelle l'API et expose le résultat sous forme de Signals (value, isLoading, error) */
  protected readonly donnees = rxResource({
    stream: () =>
      forkJoin({
        top10: this.oeuvreService.classement({ limit: 10 }),
        series: this.oeuvreService.lister({ type: 'SERIE', tri: 'annee', limit: 20 }).pipe(map((p) => p.data)),
        films: this.oeuvreService.lister({ type: 'FILM', tri: 'annee', limit: 20 }).pipe(map((p) => p.data)),
        drames: this.oeuvreService.lister({ genre: 'DRAME', limit: 20 }).pipe(map((p) => p.data)),
        comedies: this.oeuvreService.lister({ genre: 'COMEDIE', limit: 20 }).pipe(map((p) => p.data)),
      }),
  });

  /** L'œuvre mise en avant dans la bannière : la n°1 du classement */
  protected readonly vedette = computed(() => valeurSure(this.donnees)?.top10[0] ?? null);

  /** Les œuvres du Top 10 (la rangée attend des œuvres, pas des lignes de classement) */
  protected readonly top10 = computed(() => valeurSure(this.donnees)?.top10.map((l) => ({ ...l.oeuvre, noteMoyenne: l.noteMoyenne })) ?? []);

  protected readonly fondVedette = computed(() => {
    const o = this.vedette()?.oeuvre;
    const image = o?.imageFondUrl ?? o?.afficheUrl;
    return image ? `url('${image}')` : 'none';
  });
}
