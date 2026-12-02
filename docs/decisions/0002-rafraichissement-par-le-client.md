# 0002 - Rafraîchir les réservations côté client
Date : 2026-12-02 Statut : acceptée

## Contexte
La page « Mes réservations » charge les données avec `GET /reservations/mine` quand elle s’ouvre. Si l’hôtelier change ensuite le statut d’une réservation, la page déjà ouverte ne le sait pas : React ne surveille pas les changements de la base et aucune nouvelle requête n’est faite. Le client tire les données ; le serveur ne les pousse pas. Le test TA-006 passe lorsque le voyageur revient sur la page, car son effet de chargement redemande alors les réservations.

## Décision
Retenir la stratégie 1 du chapitre : après une action qui peut modifier les données, redemander la liste depuis l’effet de chargement. Un compteur déclenche cet effet après une annulation, y compris si l’API refuse l’action, afin que le message d’erreur et le statut affiché correspondent à la réponse réelle du serveur. Le retour sur la page déclenche également son chargement initial.

## Alternatives écartées
- Interroger périodiquement l’API (polling) : génère des requêtes répétées même quand aucun statut ne change.
- Recevoir les changements par Server-Sent Events : nécessite un flux serveur persistant pour une mise à jour qui peut attendre le prochain chargement de la page.
- Recevoir les changements par WebSocket : ajoute une connexion bidirectionnelle et de la complexité inutile pour cette page de consultation.

## Conséquences
La liste est à jour à l’ouverture de la page et après une action locale, sans rechargement manuel du navigateur. Un changement effectué par l’hôtelier reste invisible tant que la page demeure ouverte ; il apparaît au prochain chargement de la liste. Aucun mécanisme de notification temps réel n’est nécessaire.
