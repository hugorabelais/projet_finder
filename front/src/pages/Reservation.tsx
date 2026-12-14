import { useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import { API } from "../config";
import { jeton, setJeton } from "../auth";
import type {
  ChangeEvent,
  Chambre,
  FormEvent,
  FormulaireReservation,
  NavigationState,
  OutletContext,
} from "../types";

function dateLocale() {
  const date = new Date();
  const mois = String(date.getMonth() + 1).padStart(2, "0");
  const jour = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mois}-${jour}`;
}

export default function Reservation() {
  const { id } = useParams();
  const location = useLocation();
  const navigationState = location.state as NavigationState | null;
  const navigate = useNavigate();
  const { setConnecte } = useOutletContext<OutletContext>();
  const [chambre, setChambre] = useState<Chambre | null>(null);
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const [formulaire, setFormulaire] = useState<FormulaireReservation>(() => ({
    date_arrivee: navigationState?.date_arrivee ?? "",
    date_depart: navigationState?.date_depart ?? "",
    nb_personnes: navigationState?.nb_personnes ?? "1",
    demande_speciale: "",
  }));
  const dateMinimum = dateLocale();

  useEffect(() => {
    let annule = false;

    async function chargerChambre() {
      try {
        const reponse = await fetch(`${API}/chambres/${id}`);
        const resultat = await reponse.json();
        if (!reponse.ok) {
          throw new Error(
            resultat.erreur ||
              `Le chargement de la chambre a échoué (HTTP ${reponse.status}).`,
          );
        }
        if (!annule) setChambre(resultat);
      } catch (erreurChargement) {
        if (!annule) {
          setErreur(
            erreurChargement instanceof TypeError
              ? "Impossible de joindre l’API. Vérifiez que le serveur est démarré."
              : erreurChargement instanceof Error
                ? erreurChargement.message
                : "Le chargement de la chambre a échoué.",
          );
        }
      } finally {
        if (!annule) setChargement(false);
      }
    }

    chargerChambre();
    return () => {
      annule = true;
    };
  }, [id]);

  function changer(
    evenement: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = evenement.target;
    setFormulaire((formulaireActuel) => ({
      ...formulaireActuel,
      [name]: value,
    }));
  }

  async function reserver(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    setErreur("");

    if (formulaire.date_arrivee >= formulaire.date_depart) {
      setErreur("La date de départ doit être après la date d’arrivée.");
      return;
    }
    if (!chambre) {
      setErreur("La chambre demandée est introuvable.");
      return;
    }

    if (Number(formulaire.nb_personnes) > chambre.capacite) {
      setErreur(`Cette chambre peut accueillir au maximum ${chambre.capacite} personne(s).`);
      return;
    }

    setEnvoi(true);
    try {
      const reponse = await fetch(`${API}/reservations`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jeton()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chambre_id: Number(id),
          date_arrivee: formulaire.date_arrivee,
          date_depart: formulaire.date_depart,
          nb_personnes: Number(formulaire.nb_personnes),
          demande_speciale: formulaire.demande_speciale,
        }),
      });
      const resultat = await reponse.json();

      if (reponse.status === 401) {
        setJeton(null);
        setConnecte(false);
        navigate("/connexion", {
          replace: true,
          state: { message: "Votre session a expiré. Reconnectez-vous pour réserver." },
        });
        return;
      }
      if (!reponse.ok) {
        throw new Error(
          resultat.erreur ||
            `La réservation a échoué (HTTP ${reponse.status}).`,
        );
      }

      navigate("/mes-reservations", {
        replace: true,
        state: { message: "Votre demande de réservation a bien été enregistrée." },
      });
    } catch (erreurReservation) {
      setErreur(
        erreurReservation instanceof TypeError
          ? "Impossible de joindre l’API. Vérifiez que le serveur est démarré."
          : erreurReservation instanceof Error
            ? erreurReservation.message
            : "La réservation a échoué.",
      );
    } finally {
      setEnvoi(false);
    }
  }

  if (chargement) {
    return (
      <section className="simple-page">
        <p role="status">Chargement de la chambre…</p>
      </section>
    );
  }

  if ((erreur && !chambre) || !chambre) {
    return (
      <section className="simple-page">
        <h1>Réserver</h1>
        <p className="form-error" role="alert">{erreur}</p>
      </section>
    );
  }

  return (
    <section className="simple-page">
      <p className="eyebrow">FINALISEZ VOTRE SÉJOUR</p>
      <h1>Réserver la chambre {chambre.numero}</h1>
      <p>
        {chambre.categorie} · {chambre.capacite} personne(s) maximum ·{" "}
        {chambre.prix_nuit} € par nuit
      </p>

      <form className="auth-form" onSubmit={reserver}>
        <label>
          Date d’arrivée
          <input
            type="date"
            name="date_arrivee"
            min={dateMinimum}
            max={formulaire.date_depart || undefined}
            value={formulaire.date_arrivee}
            onChange={changer}
            required
          />
        </label>
        <label>
          Date de départ
          <input
            type="date"
            name="date_depart"
            min={formulaire.date_arrivee || dateMinimum}
            value={formulaire.date_depart}
            onChange={changer}
            required
          />
        </label>
        <label>
          Nombre de personnes
          <input
            type="number"
            name="nb_personnes"
            min="1"
            max={chambre.capacite}
            value={formulaire.nb_personnes}
            onChange={changer}
            required
          />
        </label>
        <label>
          Demande spéciale
          <textarea
            name="demande_speciale"
            rows={4}
            value={formulaire.demande_speciale}
            onChange={changer}
            placeholder="Précisez vos besoins particuliers (facultatif)"
          />
        </label>
        {erreur && (
          <p className="form-error" role="alert">
            {erreur}
          </p>
        )}
        <button className="search-submit auth-submit" disabled={envoi}>
          {envoi ? "Enregistrement…" : "Confirmer la demande"}
        </button>
      </form>
    </section>
  );
}
