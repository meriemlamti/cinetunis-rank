import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validateur personnalisé (sur un champ) : au moins une lettre ET un chiffre.
 * Même règle que l'API (schemas/auth.schema.ts) : l'utilisateur voit l'erreur avant l'envoi.
 */
export const motDePasseFortValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valeur: string = control.value ?? '';
  if (!valeur) return null; // champ vide : c'est Validators.required qui s'en charge
  const ok = /[A-Za-z]/.test(valeur) && /[0-9]/.test(valeur);
  return ok ? null : { motDePasseFaible: true };
};

/**
 * Validateur personnalisé de GROUPE : deux champs doivent être identiques
 * (ex. mot de passe et confirmation). Il est placé sur le FormGroup car il compare deux champs.
 */
export function champsIdentiquesValidator(champ: string, confirmation: string): ValidatorFn {
  return (groupe: AbstractControl): ValidationErrors | null => {
    const a = groupe.get(champ)?.value;
    const b = groupe.get(confirmation)?.value;
    return a && b && a !== b ? { champsDifferents: true } : null;
  };
}
