import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validateur personnalisé : année entre 1920 (début du cinéma tunisien) et l'année en cours.
 * Même règle que l'API (schemas/oeuvre.schema.ts).
 */
export function anneeValideValidator(min = 1920): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valeur = control.value;
    if (valeur === null || valeur === '') return null; // géré par Validators.required
    const max = new Date().getFullYear();
    const annee = Number(valeur);
    return Number.isInteger(annee) && annee >= min && annee <= max ? null : { anneeInvalide: { min, max } };
  };
}

/**
 * Validateur personnalisé de GROUPE : un FILM doit avoir une durée, une SÉRIE un nombre d'épisodes.
 * Il est placé sur le FormGroup car la règle dépend de DEUX champs (type + durée ou épisodes).
 */
export const dureeOuEpisodesValidator: ValidatorFn = (groupe: AbstractControl): ValidationErrors | null => {
  const type = groupe.get('type')?.value;
  if (type === 'FILM' && !groupe.get('dureeMinutes')?.value) return { dureeObligatoire: true };
  if (type === 'SERIE' && !groupe.get('nbEpisodes')?.value) return { episodesObligatoires: true };
  return null;
};

/** Validateur personnalisé : adresse web commençant par http:// ou https:// (champ facultatif). */
export const urlValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valeur: string = control.value ?? '';
  if (!valeur) return null;
  try {
    const url = new URL(valeur);
    return url.protocol === 'http:' || url.protocol === 'https:' ? null : { url: true };
  } catch {
    return { url: true };
  }
};

/** Validateur personnalisé sur le FormArray des acteurs : une même personne ne peut apparaître qu'une fois. */
export const acteursUniquesValidator: ValidatorFn = (tableau: AbstractControl): ValidationErrors | null => {
  const ids = (tableau as FormArray).controls.map((c) => c.get('personneId')?.value).filter((id) => id);
  return new Set(ids).size === ids.length ? null : { acteurEnDouble: true };
};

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
