import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup } from '@angular/forms';

/** Traduit les erreurs de validation d'un champ en un message en français (le premier trouvé). */
export function messageErreur(control: AbstractControl | null): string | null {
  if (!control || !control.errors || !(control.touched || control.dirty)) return null;
  const e = control.errors;
  if (e['required']) return 'Ce champ est obligatoire.';
  if (e['email']) return "L'adresse email n'est pas valide.";
  if (e['minlength']) return `Au moins ${e['minlength'].requiredLength} caractères.`;
  if (e['maxlength']) return `Au plus ${e['maxlength'].requiredLength} caractères.`;
  if (e['pattern']) return 'Caractères autorisés : lettres, chiffres, « . », « _ » et « - ».';
  if (e['min']) return `La valeur minimale est ${e['min'].min}.`;
  if (e['max']) return `La valeur maximale est ${e['max'].max}.`;
  if (e['anneeInvalide']) return `L'année doit être comprise entre ${e['anneeInvalide'].min} et ${e['anneeInvalide'].max}.`;
  if (e['url']) return "L'adresse doit commencer par http:// ou https://.";
  if (e['motDePasseFaible']) return 'Le mot de passe doit contenir au moins une lettre et un chiffre.';
  if (e['serveur']) return e['serveur'];
  return 'Valeur invalide.';
}

/**
 * Erreur renvoyée par l'API ({ status, message, errors: [{ champ, message }] }) :
 * chaque erreur de champ est affichée sous le champ correspondant du formulaire.
 * Retourne le message général à afficher en haut du formulaire.
 */
export function appliquerErreursApi(form: FormGroup, err: unknown): string {
  if (!(err instanceof HttpErrorResponse) || err.status === 0) {
    return 'Impossible de contacter le serveur. Réessayez dans un instant.';
  }
  const corps = err.error as { message?: string; errors?: { champ: string; message: string }[] } | null;
  for (const e of corps?.errors ?? []) {
    const control = form.get(e.champ);
    if (control) {
      control.setErrors({ serveur: e.message });
      control.markAsTouched();
    }
  }
  return corps?.message ?? 'Une erreur est survenue.';
}
