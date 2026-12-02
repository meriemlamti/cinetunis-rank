export interface Avis {
  id: number;
  note: number;
  commentaire: string;
  dateCreation: string;
  oeuvreId: number;
  utilisateurId: number;
  utilisateur: { id: number; pseudo: string };
}
