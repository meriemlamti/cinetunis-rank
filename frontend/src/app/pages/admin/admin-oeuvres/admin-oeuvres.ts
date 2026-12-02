import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { OeuvreService } from '../../../core/services/oeuvre.service';
import { Oeuvre, TypeOeuvre } from '../../../core/models/oeuvre.model';
import { LibellePipe } from '../../../shared/pipes/libelle.pipe';

/**
 * Espace admin : liste de toutes les œuvres avec recherche, filtre et pagination,
 * et les actions Créer / Modifier / Supprimer (BF-14, BF-15). Route protégée par adminGuard.
 */
@Component({
  selector: 'app-admin-oeuvres',
  imports: [RouterLink, DecimalPipe, LibellePipe],
  templateUrl: './admin-oeuvres.html',
  styleUrl: './admin.css',
})
export class AdminOeuvres {
  private readonly oeuvreService = inject(OeuvreService);

  protected readonly recherche = signal('');
  protected readonly type = signal<TypeOeuvre | ''>('');
  protected readonly page = signal(1);

  protected readonly oeuvres = rxResource({
    params: () => ({ q: this.recherche(), type: this.type(), page: this.page(), limit: 15, tri: 'recent' as const }),
    stream: ({ params }) => this.oeuvreService.lister(params),
  });

  /** Message affiché après une action (création, modification, suppression) */
  protected readonly message = signal<string | null>(
    (history.state as { message?: string } | null)?.message ?? null,
  );
  protected readonly erreur = signal<string | null>(null);

  protected readonly total = computed(() => (this.oeuvres.hasValue() ? this.oeuvres.value().total : 0));

  protected rechercher(texte: string): void {
    this.recherche.set(texte.trim());
    this.page.set(1);
  }

  protected filtrer(type: string): void {
    this.type.set(type as TypeOeuvre | '');
    this.page.set(1);
  }

  /** BF-15 : suppression avec confirmation */
  protected supprimer(o: Oeuvre): void {
    const avertissement = o.nbAvis ? `\nSes ${o.nbAvis} avis seront aussi supprimés.` : '';
    if (!confirm(`Supprimer « ${o.titre} » ?${avertissement}`)) return;
    this.erreur.set(null);
    this.oeuvreService.supprimer(o.id).subscribe({
      next: () => {
        this.message.set(`« ${o.titre} » a été supprimée.`);
        this.oeuvres.reload();
      },
      error: () => this.erreur.set(`Impossible de supprimer « ${o.titre} ».`),
    });
  }
}
