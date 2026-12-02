import { Component, computed, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { valeurSure } from '../../core/resource';
import { OeuvreService } from '../../core/services/oeuvre.service';
import { DureePipe } from '../../shared/pipes/duree.pipe';
import { EtoilesPipe } from '../../shared/pipes/etoiles.pipe';
import { LibellePipe } from '../../shared/pipes/libelle.pipe';

/**
 * Fiche d'une œuvre : /oeuvres/:id
 * L'id vient de la route (paramètre :id) grâce à withComponentInputBinding().
 * Quand on passe d'une fiche à une autre, l'input change et les données sont rechargées automatiquement.
 */
@Component({
  selector: 'app-fiche-oeuvre',
  imports: [RouterLink, DecimalPipe, DatePipe, DureePipe, EtoilesPipe, LibellePipe],
  templateUrl: './fiche-oeuvre.html',
  styleUrl: './fiche-oeuvre.css',
})
export class FicheOeuvre {
  private readonly oeuvreService = inject(OeuvreService);

  /** Paramètre de route :id, converti en nombre */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly oeuvre = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => this.oeuvreService.obtenir(id),
  });

  /** Avis : page et tri modifiables, rechargés quand l'un des deux change */
  protected readonly pageAvis = signal(1);
  protected readonly triAvis = signal<'recent' | 'note'>('recent');
  protected readonly avis = rxResource({
    params: () => ({ id: this.id(), page: this.pageAvis(), tri: this.triAvis() }),
    stream: ({ params }) => this.oeuvreService.avis(params.id, params.page, params.tri),
  });

  /** Barres de répartition : pourcentage de chaque note, de 5 à 1 étoiles */
  protected readonly repartition = computed(() => {
    const o = valeurSure(this.oeuvre);
    if (!o) return [];
    return (['5', '4', '3', '2', '1'] as const).map((note) => ({
      note,
      nb: o.repartition[note],
      pourcent: o.nbAvis ? Math.round((o.repartition[note] / o.nbAvis) * 100) : 0,
    }));
  });

  protected readonly fond = computed(() => {
    const o = valeurSure(this.oeuvre);
    const image = o?.imageFondUrl ?? o?.afficheUrl;
    return image ? `url('${image}')` : 'none';
  });

  constructor() {
    const titre = inject(Title);
    // Titre de l'onglet du navigateur = titre de l'œuvre
    effect(() => {
      const o = valeurSure(this.oeuvre);
      if (o) titre.setTitle(`${o.titre} – CinéTunis Rank`);
    });
    // Nouvelle œuvre → on revient à la première page d'avis
    effect(() => {
      this.id();
      this.pageAvis.set(1);
    });
  }

  protected initiale(pseudo: string): string {
    return pseudo.charAt(0).toUpperCase();
  }

  /** Couleur d'avatar stable pour un pseudo donné */
  protected couleur(pseudo: string): string {
    const teinte = [...pseudo].reduce((s, c) => s + c.charCodeAt(0), 0) % 360;
    return `hsl(${teinte} 55% 65%)`;
  }
}
