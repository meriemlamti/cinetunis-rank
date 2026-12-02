import { Component, computed, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AvisService } from '../../core/services/avis.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { FormulaireAvis } from '../../shared/components/formulaire-avis/formulaire-avis';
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
  imports: [RouterLink, FormulaireAvis, DecimalPipe, DatePipe, DureePipe, EtoilesPipe, LibellePipe],
  templateUrl: './fiche-oeuvre.html',
  styleUrl: './fiche-oeuvre.css',
})
export class FicheOeuvre {
  private readonly oeuvreService = inject(OeuvreService);
  private readonly avisService = inject(AvisService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly watchlist = inject(WatchlistService);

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

  /** Appelé par le formulaire d'avis (@Output change) : la note moyenne et la liste ont changé */
  protected avisModifies(): void {
    this.oeuvre.reload();
    this.avis.reload();
  }

  protected allerAuxAvis(): void {
    document.getElementById('votre-avis')?.scrollIntoView({ behavior: 'smooth' });
  }

  /** Bouton « Ma liste » : ajoute ou retire l'œuvre ; non connecté → page de connexion */
  protected basculerListe(id: number): void {
    if (!this.auth.estConnecte()) {
      this.router.navigate(['/connexion'], { queryParams: { retour: this.router.url } });
      return;
    }
    const action = this.watchlist.contient(id) ? this.watchlist.retirer(id) : this.watchlist.ajouter(id);
    action.subscribe();
  }

  /** BF-11 : un administrateur peut supprimer n'importe quel avis (modération) */
  protected moderer(avisId: number, pseudo: string): void {
    if (!confirm(`Supprimer l'avis de ${pseudo} ?`)) return;
    this.avisService.supprimer(avisId).subscribe(() => this.avisModifies());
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
