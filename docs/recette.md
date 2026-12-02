# Recette Finder

## TA-006 - Afficher le statut décidé par l’hôtelier

**But :** vérifier qu’un voyageur retrouve le statut mis à jour lorsqu’il revient sur « Mes réservations », et constater qu’une page laissée ouverte ne reçoit pas de mise à jour temps réel.

**Préconditions :**
- L’API et le front sont démarrés.
- Une réservation existe et le voyageur peut la consulter.
- Un compte hôtelier peut modifier le statut de cette réservation.

**Déroulement :**
1. Se connecter comme voyageur et ouvrir « Mes réservations » ; noter le statut affiché.
2. Sans fermer cet écran, faire décider à l’hôtelier un nouveau statut (`confirmee` ou `refusee`) via l’API.
3. Constater que l’écran resté ouvert conserve son ancien affichage : aucune requête ni notification n’a actualisé la page.
4. Naviguer vers une autre page, puis revenir à « Mes réservations ».

**Résultat attendu :** à la réouverture, l’effet de chargement appelle `GET /reservations/mine` et affiche le nouveau statut. Le changement n’est pas poussé au navigateur pendant que la page reste ouverte.

**Consignation :** le comportement correspond à la stratégie 1 de l’ADR 0002 : l’effet s’exécute à l’ouverture de la page et redemande la liste. La vérification visuelle de bout en bout avec deux comptes et une API démarrée reste à effectuer dans l’environnement de recette ; elle n’a pas été exécutée pendant cette modification documentaire.
