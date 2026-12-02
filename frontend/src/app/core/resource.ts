import { Resource } from '@angular/core';

/**
 * Lit la valeur d'une ressource sans risque.
 * Depuis Angular 20, lire resource.value() quand la requête a échoué (ex. 404) LANCE une erreur :
 * on vérifie donc d'abord hasValue().
 */
export function valeurSure<T>(ressource: Resource<T>): T | undefined {
  return ressource.hasValue() ? ressource.value() : undefined;
}
