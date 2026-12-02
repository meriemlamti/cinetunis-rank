import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { OeuvreService } from '../../../core/services/oeuvre.service';
import { PersonneService } from '../../../core/services/personne.service';
import { GENRES, Genre, OeuvreDetail, OeuvreInput, TypeOeuvre } from '../../../core/models/oeuvre.model';
import { valeurSure } from '../../../core/resource';
import { LibellePipe } from '../../../shared/pipes/libelle.pipe';
import { appliquerErreursApi, messageErreur } from '../../../shared/validators/erreurs-formulaire';
import {
  acteursUniquesValidator,
  anneeValideValidator,
  dureeOuEpisodesValidator,
  urlValidator,
} from '../../../shared/validators/validateurs';

/** Une ligne de la distribution : quel acteur, quel personnage */
type LigneActeur = FormGroup<{
  personneId: FormControl<number | null>;
  personnage: FormControl<string>;
}>;

/** Transforme le paramètre :id (absent pour une création) en nombre ou undefined */
const idOuRien = (v: unknown) => (v === undefined || v === null || v === '' ? undefined : Number(v));

/**
 * Formulaire réactif de création (/admin/oeuvres/nouvelle) et de modification (/admin/oeuvres/:id/modifier)
 * d'une œuvre (BF-14, BF-15, BF-16).
 * Validateurs personnalisés : anneeValideValidator, dureeOuEpisodesValidator (groupe), urlValidator,
 * acteursUniquesValidator (FormArray). La distribution est un FormArray : on ajoute ou retire des lignes.
 */
@Component({
  selector: 'app-formulaire-oeuvre',
  imports: [ReactiveFormsModule, RouterLink, LibellePipe],
  templateUrl: './formulaire-oeuvre.html',
  styleUrl: './formulaire-oeuvre.css',
})
export class FormulaireOeuvre {
  private readonly fb = inject(FormBuilder);
  private readonly oeuvreService = inject(OeuvreService);
  private readonly personneService = inject(PersonneService);
  private readonly router = inject(Router);

  /** Paramètre de route :id (seulement en modification) */
  readonly id = input(undefined, { transform: idOuRien });
  protected readonly modification = computed(() => this.id() !== undefined);

  protected readonly genres = GENRES;
  protected readonly messageErreur = messageErreur;

  protected readonly form = this.fb.group(
    {
      titre: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]),
      titreOriginal: this.fb.nonNullable.control('', Validators.maxLength(150)),
      type: this.fb.nonNullable.control<TypeOeuvre>('FILM', Validators.required),
      annee: this.fb.control<number | null>(null, [Validators.required, anneeValideValidator()]),
      genre: this.fb.nonNullable.control<Genre>('DRAME', Validators.required),
      synopsis: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(20), Validators.maxLength(2000)]),
      dureeMinutes: this.fb.control<number | null>(null, [Validators.min(1), Validators.max(600)]),
      nbEpisodes: this.fb.control<number | null>(null, [Validators.min(1), Validators.max(5000)]),
      afficheUrl: this.fb.nonNullable.control('', urlValidator),
      imageFondUrl: this.fb.nonNullable.control('', urlValidator),
      realisateurId: this.fb.control<number | null>(null, Validators.required),
      acteurs: this.fb.array<LigneActeur>([], acteursUniquesValidator),
    },
    { validators: dureeOuEpisodesValidator },
  );

  /** Le type choisi, en Signal : le template affiche « Durée » pour un film, « Épisodes » pour une série */
  protected readonly type = toSignal(this.form.controls.type.valueChanges, { initialValue: this.form.controls.type.value });
  /** Aperçu de l'affiche pendant la saisie de l'URL */
  protected readonly apercuAffiche = toSignal(this.form.controls.afficheUrl.valueChanges, { initialValue: '' });
  protected readonly longueurSynopsis = toSignal(this.form.controls.synopsis.valueChanges, { initialValue: '' });

  /** Toutes les personnes, pour les listes déroulantes réalisateur et acteurs */
  protected readonly personnes = rxResource({ stream: () => this.personneService.lister({ limit: 50 }) });
  protected readonly realisateurs = computed(() => (valeurSure(this.personnes)?.data ?? []).filter((p) => p.role !== 'ACTEUR'));
  protected readonly toutesLesPersonnes = computed(() => valeurSure(this.personnes)?.data ?? []);

  protected readonly chargement = signal(false);
  protected readonly envoiEnCours = signal(false);
  protected readonly erreurServeur = signal<string | null>(null);
  private enregistre = false;

  get acteurs(): FormArray<LigneActeur> {
    return this.form.controls.acteurs;
  }

  constructor() {
    // En modification : on charge l'œuvre et on remplit le formulaire
    effect(() => {
      const id = this.id();
      if (id === undefined) return;
      this.chargement.set(true);
      this.oeuvreService.obtenir(id).subscribe({
        next: (o) => {
          this.remplir(o);
          this.chargement.set(false);
        },
        error: () => {
          this.erreurServeur.set(`Aucune œuvre avec l'id ${id}.`);
          this.chargement.set(false);
        },
      });
    });
  }

  protected ajouterActeur(personneId: number | null = null, personnage = ''): void {
    this.acteurs.push(
      this.fb.group({
        personneId: this.fb.control<number | null>(personneId, Validators.required),
        personnage: this.fb.nonNullable.control(personnage, Validators.maxLength(100)),
      }),
    );
  }

  protected retirerActeur(index: number): void {
    this.acteurs.removeAt(index);
    this.form.markAsDirty();
  }

  /** Message d'erreur du validateur de groupe, affiché sous le champ concerné */
  protected erreurDureeOuEpisodes(): string | null {
    if (!this.form.controls.dureeMinutes.touched && !this.form.controls.nbEpisodes.touched && !this.form.touched) return null;
    if (this.form.hasError('dureeObligatoire')) return 'La durée est obligatoire pour un film.';
    if (this.form.hasError('episodesObligatoires')) return "Le nombre d'épisodes est obligatoire pour une série.";
    return null;
  }

  protected envoyer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erreurServeur.set('Le formulaire contient des erreurs : corrigez les champs en rouge.');
      return;
    }
    const v = this.form.getRawValue();
    const texteOuNull = (s: string) => (s.trim() ? s.trim() : null);
    const donnees: OeuvreInput = {
      titre: v.titre.trim(),
      titreOriginal: texteOuNull(v.titreOriginal),
      type: v.type,
      annee: Number(v.annee),
      genre: v.genre,
      synopsis: v.synopsis.trim(),
      dureeMinutes: v.type === 'FILM' ? Number(v.dureeMinutes) : null,
      nbEpisodes: v.type === 'SERIE' ? Number(v.nbEpisodes) : null,
      afficheUrl: texteOuNull(v.afficheUrl),
      imageFondUrl: texteOuNull(v.imageFondUrl),
      realisateurId: Number(v.realisateurId),
      acteurs: v.acteurs.map((a) => ({ personneId: Number(a.personneId), personnage: texteOuNull(a.personnage) })),
    };

    const id = this.id();
    const requete = id !== undefined ? this.oeuvreService.modifier(id, donnees) : this.oeuvreService.creer(donnees);
    this.envoiEnCours.set(true);
    this.erreurServeur.set(null);
    requete.subscribe({
      next: (o) => {
        this.enregistre = true;
        const message = id !== undefined ? `« ${o.titre} » a été modifiée.` : `« ${o.titre} » a été ajoutée au catalogue.`;
        this.router.navigate(['/admin/oeuvres'], { state: { message } });
      },
      error: (err) => {
        this.erreurServeur.set(appliquerErreursApi(this.form, err));
        this.envoiEnCours.set(false);
      },
    });
  }

  /** Utilisé par le guard canDeactivate : prévenir avant de quitter avec des modifications non enregistrées */
  peutQuitter(): boolean {
    return this.enregistre || !this.form.dirty || confirm('Quitter sans enregistrer vos modifications ?');
  }

  private remplir(o: OeuvreDetail): void {
    this.form.patchValue({
      titre: o.titre,
      titreOriginal: o.titreOriginal ?? '',
      type: o.type,
      annee: o.annee,
      genre: o.genre,
      synopsis: o.synopsis,
      dureeMinutes: o.dureeMinutes,
      nbEpisodes: o.nbEpisodes,
      afficheUrl: o.afficheUrl ?? '',
      imageFondUrl: o.imageFondUrl ?? '',
      realisateurId: o.realisateurId,
    });
    this.acteurs.clear();
    o.acteurs.forEach((a) => this.ajouterActeur(a.id, a.personnage ?? ''));
    this.form.markAsPristine();
  }
}
