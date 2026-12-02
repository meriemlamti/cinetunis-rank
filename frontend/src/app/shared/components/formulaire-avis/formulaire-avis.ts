import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { AvisService } from '../../../core/services/avis.service';
import { valeurSure } from '../../../core/resource';
import { EtoilesPipe } from '../../pipes/etoiles.pipe';
import { NotationEtoiles } from '../notation-etoiles/notation-etoiles';
import { appliquerErreursApi, messageErreur } from '../../validators/erreurs-formulaire';

/**
 * Bloc « Votre avis » de la fiche d'une œuvre (BF-08 à BF-10).
 * - non connecté : invitation à se connecter
 * - pas encore d'avis : formulaire (étoiles + commentaire)
 * - avis déjà donné : affichage, avec « Modifier » et « Supprimer » (un seul avis par œuvre, BF-09)
 * Après chaque changement, il prévient la fiche par l'@Output « change » pour qu'elle recharge la note moyenne.
 */
@Component({
  selector: 'app-formulaire-avis',
  imports: [ReactiveFormsModule, RouterLink, NotationEtoiles, EtoilesPipe],
  templateUrl: './formulaire-avis.html',
  styleUrl: './formulaire-avis.css',
})
export class FormulaireAvis {
  private readonly avisService = inject(AvisService);
  protected readonly auth = inject(AuthService);
  protected readonly router = inject(Router);

  readonly oeuvreId = input.required<number>();
  readonly change = output<void>();

  /** Mon avis sur l'œuvre (rechargé si l'œuvre ou l'utilisateur change) */
  protected readonly monAvis = rxResource({
    params: () => ({ id: this.oeuvreId(), connecte: this.auth.estConnecte() }),
    stream: ({ params }) => (params.connecte ? this.avisService.monAvis(params.id) : of(null)),
  });
  protected readonly avisExistant = computed(() => valeurSure(this.monAvis) ?? null);

  protected readonly enEdition = signal(false);
  protected readonly envoiEnCours = signal(false);
  protected readonly erreurServeur = signal<string | null>(null);
  protected readonly messageErreur = messageErreur;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    // min(1) : 0 veut dire « aucune étoile choisie »
    note: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
    commentaire: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
  });

  /** Nombre de caractères tapés, mis à jour à chaque frappe (valueChanges transformé en Signal) */
  protected readonly longueur = toSignal(this.form.controls.commentaire.valueChanges, { initialValue: '' });

  constructor() {
    // Nouvelle œuvre : on referme l'édition
    effect(() => {
      this.oeuvreId();
      this.enEdition.set(false);
    });
  }

  protected commencerEdition(): void {
    const a = this.avisExistant();
    this.form.reset(a ? { note: a.note, commentaire: a.commentaire } : { note: 0, commentaire: '' });
    this.erreurServeur.set(null);
    this.enEdition.set(true);
  }

  protected annuler(): void {
    this.enEdition.set(false);
    this.form.reset({ note: 0, commentaire: '' });
  }

  protected envoyer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const existant = this.avisExistant();
    const data = this.form.getRawValue();
    const requete = existant ? this.avisService.modifier(existant.id, data) : this.avisService.publier(this.oeuvreId(), data);

    this.envoiEnCours.set(true);
    this.erreurServeur.set(null);
    requete.subscribe({
      next: () => this.apresChangement(),
      error: (err) => {
        this.erreurServeur.set(appliquerErreursApi(this.form, err));
        this.envoiEnCours.set(false);
      },
    });
  }

  protected supprimer(): void {
    const existant = this.avisExistant();
    if (!existant || !confirm('Supprimer votre avis sur cette œuvre ?')) return;
    this.avisService.supprimer(existant.id).subscribe({
      next: () => this.apresChangement(),
      error: () => this.erreurServeur.set("La suppression de l'avis a échoué."),
    });
  }

  private apresChangement(): void {
    this.envoiEnCours.set(false);
    this.enEdition.set(false);
    this.form.reset({ note: 0, commentaire: '' });
    this.monAvis.reload();
    this.change.emit();
  }
}
