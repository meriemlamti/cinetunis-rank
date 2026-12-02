import { HttpParams } from '@angular/common/http';

/**
 * Adresse de l'API. Relative : en développement, proxy.conf.json redirige /api vers http://localhost:5000 ;
 * avec Docker, c'est Nginx qui le fera. Pas de problème de CORS dans les deux cas.
 */
export const API_URL = '/api';

/** Transforme un objet de filtres en paramètres d'URL, en ignorant les valeurs vides. */
export function versParams(filtres: object): HttpParams {
  let params = new HttpParams();
  for (const [cle, valeur] of Object.entries(filtres)) {
    if (valeur !== undefined && valeur !== null && valeur !== '') {
      params = params.set(cle, String(valeur));
    }
  }
  return params;
}
