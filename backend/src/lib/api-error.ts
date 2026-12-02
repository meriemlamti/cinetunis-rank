/** Détail d'une erreur sur un champ précis (ex. { champ: "annee", message: "..." }). */
export type ErreurChamp = { champ: string; message: string };

/**
 * Erreur « métier » que les services peuvent lancer : 404, 409…
 * Le middleware de gestion des erreurs la transforme en réponse JSON.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors: ErreurChamp[] = [],
  ) {
    super(message);
  }

  /** 401 : pas de token, ou token invalide / expiré */
  static nonAuthentifie(message = "Vous devez être connecté.") {
    return new ApiError(401, message);
  }

  /** 403 : connecté, mais pas le droit (ex. un USER qui veut supprimer une œuvre) */
  static interdit(message = "Vous n'avez pas le droit d'effectuer cette action.") {
    return new ApiError(403, message);
  }

  static introuvable(message = "Ressource introuvable.") {
    return new ApiError(404, message);
  }

  static requeteInvalide(message: string, errors: ErreurChamp[] = []) {
    return new ApiError(400, message, errors);
  }

  static conflit(message: string, errors: ErreurChamp[] = []) {
    return new ApiError(409, message, errors);
  }
}
