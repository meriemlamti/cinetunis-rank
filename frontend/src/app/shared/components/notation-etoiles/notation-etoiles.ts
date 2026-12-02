import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const LIBELLES = ['', 'Décevant', 'Moyen', 'Bien', 'Très bien', "Chef-d'œuvre"];

/**
 * Choix d'une note de 1 à 5 en cliquant sur des étoiles.
 * Il implémente ControlValueAccessor : il s'utilise dans un formulaire réactif exactement
 * comme un <input>, avec formControlName="note" (Angular lit et écrit la valeur à travers lui).
 */
@Component({
  selector: 'app-notation-etoiles',
  templateUrl: './notation-etoiles.html',
  styleUrl: './notation-etoiles.css',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NotationEtoiles), multi: true }],
})
export class NotationEtoiles implements ControlValueAccessor {
  /** Taille des étoiles en pixels */
  readonly taille = input(32);

  protected readonly etoiles = [1, 2, 3, 4, 5];
  protected readonly valeur = signal(0);
  /** Étoile survolée (aperçu avant de cliquer) */
  protected readonly survol = signal(0);
  protected readonly desactive = signal(false);

  /** Ce qui est affiché : l'aperçu au survol, sinon la note choisie */
  protected readonly affichee = computed(() => this.survol() || this.valeur());
  protected readonly libelle = computed(() => LIBELLES[this.affichee()]);

  // Fonctions fournies par Angular pour le prévenir des changements
  private onChange: (note: number) => void = () => {};
  private onTouched: () => void = () => {};

  protected choisir(note: number): void {
    if (this.desactive()) return;
    this.valeur.set(note);
    this.onChange(note);
    this.onTouched();
  }

  /** Flèches du clavier : accessibilité */
  protected clavier(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') this.choisir(Math.min(5, this.valeur() + 1));
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') this.choisir(Math.max(1, this.valeur() - 1));
    else return;
    event.preventDefault();
  }

  // ----- ControlValueAccessor : appelé par Angular -----
  writeValue(note: number | null): void {
    this.valeur.set(note ?? 0);
  }
  registerOnChange(fn: (note: number) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(desactive: boolean): void {
    this.desactive.set(desactive);
  }
}
