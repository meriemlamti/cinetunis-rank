export type Role = 'USER' | 'ADMIN';

export interface Utilisateur {
  id: number;
  email: string;
  pseudo: string;
  role: Role;
  createdAt: string;
}

/** Réponse de POST /api/auth/login et /api/auth/register */
export interface ReponseAuth {
  token: string;
  utilisateur: Utilisateur;
}

/** Réponse de GET /api/auth/me */
export interface Profil extends Utilisateur {
  nbAvis: number;
  nbWatchlist: number;
  avis: {
    id: number;
    note: number;
    commentaire: string;
    dateCreation: string;
    oeuvre: { id: number; titre: string; type: 'FILM' | 'SERIE'; annee: number; afficheUrl: string | null };
  }[];
}

export interface InscriptionInput {
  email: string;
  pseudo: string;
  motDePasse: string;
}

export interface ConnexionInput {
  email: string;
  motDePasse: string;
}
