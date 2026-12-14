import type { Dispatch, ReactNode, SetStateAction } from "react";
import type { To } from "react-router-dom";

export type { ChangeEvent, FormEvent } from "react";

export interface Hotel {
  hotel_id: number;
  nom: string;
  adresse: string;
  code_postal: string;
  ville: string;
  description: string;
  etoiles: number;
}

export interface Chambre {
  chambre_id: number;
  hotel_id: number;
  numero: number | string;
  categorie: string;
  capacite: number;
  prix_nuit: number;
  description: string;
}

export type StatutReservation =
  | "en_attente"
  | "confirmee"
  | "refusee"
  | "annulee";

export interface Reservation {
  reservation_id: number;
  chambre: {
    numero: number | string;
    hotel: Pick<Hotel, "nom">;
  };
  statut: StatutReservation;
  date_arrivee: string;
  date_depart: string;
  nb_personnes: number;
  demande_speciale: string | null;
}

export interface OutletContext {
  connecte: boolean;
  setConnecte: Dispatch<SetStateAction<boolean>>;
}

export interface NavigationState {
  from?: To;
  message?: string;
  date_arrivee?: string;
  date_depart?: string;
  nb_personnes?: string;
}

export interface CriteresRecherche {
  hotel_id: string;
  date_debut: string;
  date_fin: string;
  capacite: string;
  prix_max: string;
  categorie: string;
}

export type CriteresRechercheValides = Partial<CriteresRecherche>;

export interface PropsListeChambres {
  chambres: Chambre[];
  chambreSelectionnee: Chambre | null;
  onChoix: (chambre: Chambre) => void;
}

export interface PropsFicheChambre {
  chambre: Chambre;
  onFermer: () => void;
  dateDebut?: string;
  dateFin?: string;
  capacite?: string;
}

export interface PropsFicheHotel {
  hotel: Hotel;
}

export interface ChampsInscription {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  mot_de_passe: string;
}

export interface DonneesInscription
  extends Omit<ChampsInscription, "telephone"> {
  telephone?: string;
}

export interface FormulaireReservation {
  date_arrivee: string;
  date_depart: string;
  nb_personnes: string;
  demande_speciale: string;
}

export interface PropsRouteProtegee {
  children: ReactNode;
}
