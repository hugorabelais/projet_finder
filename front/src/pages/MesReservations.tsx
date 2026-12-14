import { useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import { API } from "../config";
import { jeton, setJeton } from "../auth";
import type { NavigationState, OutletContext, Reservation } from "../types";

export default function MesReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [versionListe, setVersionListe] = useState(0);
  const [annulationEnCours, setAnnulationEnCours] = useState<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const navigationState = location.state as NavigationState | null;
  const { setConnecte } = useOutletContext<OutletContext>();

  useEffect(() => {
    let annule = false;

    async function chargerReservations() {
      try {
        const reponse = await fetch(`${API}/reservations/mine`, {
          headers: { Authorization: `Bearer ${jeton()}` },
        });

        if (reponse.status === 401) {
          setJeton(null);
          setConnecte(false);
          navigate("/connexion", { replace: true });
          return;
        }

        const resultat = await reponse.json();
        if (!reponse.ok) {
          throw new Error(
            resultat.erreur ||
              `Le chargement des réservations a échoué (HTTP ${reponse.status}).`,
          );
        }
        if (!Array.isArray(resultat)) {
          throw new Error("La réponse de l’API n’est pas une liste de réservations.");
        }

        if (!annule) setReservations(resultat);
      } catch (erreurChargement) {
        if (!annule) {
          setErreur(
            erreurChargement instanceof TypeError
              ? "Impossible de joindre l’API. Vérifiez que le serveur est démarré."
              : erreurChargement instanceof Error
                ? erreurChargement.message
                : "Le chargement des réservations a échoué.",
          );
        }
      } finally {
        if (!annule) setChargement(false);
      }
    }

    chargerReservations();
    return () => {
      annule = true;
    };
  }, [navigate, setConnecte, versionListe]);

  function recharger() {
    setErreur("");
    setChargement(true);
    setVersionListe((version) => version + 1);
  }

  async function annuler(reservationId: number) {
    if (annulationEnCours !== null) return;

    setAnnulationEnCours(reservationId);
    setErreur("");
    try {
      const reponse = await fetch(`${API}/reservations/${reservationId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${jeton()}` },
      });

      if (reponse.status === 401) {
        setJeton(null);
        setConnecte(false);
        navigate("/connexion", { replace: true });
        return;
      }

      if (!reponse.ok) {
        const resultat = await reponse.json();
        setErreur(
          resultat.erreur ||
            `L’annulation a échoué (HTTP ${reponse.status}).`,
        );
        setVersionListe((version) => version + 1);
        return;
      }

      recharger();
    } catch (erreurAnnulation) {
      setErreur(
        erreurAnnulation instanceof TypeError
          ? "Impossible de joindre l’API. Réessayez plus tard."
          : erreurAnnulation instanceof Error
            ? erreurAnnulation.message
            : "L’annulation a échoué.",
      );
    } finally {
      setAnnulationEnCours(null);
    }
  }

  return (
    <section className="simple-page">
      <h1>Mes réservations</h1>
      {navigationState?.message && (
        <p className="form-success" role="status">
          {navigationState.message}
        </p>
      )}
      {erreur && (
        <p className="form-error" role="alert">
          {erreur}
        </p>
      )}
      {chargement ? (
        <p role="status">Chargement de vos réservations…</p>
      ) : reservations.length === 0 ? (
        <p>Vous n’avez pas encore de réservation.</p>
      ) : (
        <ul className="reservation-list">
          {reservations.map((reservation) => (
            <li key={reservation.reservation_id}>
              <strong>Chambre n° {reservation.chambre.numero}</strong>
              <span>Hôtel : {reservation.chambre.hotel.nom}</span>
              <span>Statut : {reservation.statut}</span>
              <span>
                Du {reservation.date_arrivee.slice(0, 10)} au{" "}
                {reservation.date_depart.slice(0, 10)}
              </span>
              <span>Nombre de personnes : {reservation.nb_personnes}</span>
              {reservation.demande_speciale && (
                <span>Demande spéciale : {reservation.demande_speciale}</span>
              )}
              {["en_attente", "confirmee"].includes(reservation.statut) && (
                <button
                  className="reservation-cancel"
                  type="button"
                  onClick={() => annuler(reservation.reservation_id)}
                  disabled={annulationEnCours !== null}
                >
                  {annulationEnCours === reservation.reservation_id
                    ? "Annulation…"
                    : "Annuler la réservation"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
