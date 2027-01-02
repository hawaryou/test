# ✨ ShinyDex Hawaryou

[Ouvrir ShinyDex](https://hawaryou.github.io/test/shiny-dex/?v=33) · [Paramètres & sauvegarde](https://hawaryou.github.io/test/shiny-dex/?v=33#settings) · [Classeur Google Sheets](https://docs.google.com/spreadsheets/d/1Ikt96ssgDPlfan7PKh3GQI4rjYpldzXJN_t9grx5L3M/edit)

## Version 33 · Souvenirs du jour et Bingo Shiny

Les souvenirs affichent les captures du même jour et du même mois des années précédentes. Une carte apparaît sur l’accueil lorsqu’il existe des souvenirs. Le journal permet de parcourir les dates.

Le Bingo Shiny propose une grille de neuf défis et trois styles. Les objectifs automatiques portent sur les fiches ajoutées après la création de la grille, y compris les saisies rétroactives. Les défis personnels se cochent manuellement et peuvent être renommés. Une grille remplacée est archivée sous forme de résultat. Les données suivent la synchronisation habituelle de ShinyDex.

## Version 32 · Bilan annuel et célébrations

Depuis **Mes captures → Bilan annuel**, consulte les statistiques par année et par mois, les jeux, les méthodes et le record de tentatives. Exporte une carte PNG. Les captures sans date sont exclues des statistiques annuelles.

Une nouvelle capture affiche une célébration configurable dans le bilan annuel. Les modes confettis, discret et désactivé sont disponibles. Les préférences de réduction des animations sont respectées.

## Version 31 · Actualisation entre appareils

Le bouton d’actualisation dans l’en-tête relit Google Sheets. Sur un navigateur associé, la collection est aussi vérifiée au retour au premier plan et environ chaque minute lorsque la page est visible et qu’aucune saisie n’est active. Les lectures automatiques ne valident pas les opérations en attente.

Pour retrouver une capture sur un autre appareil, vérifie que l’appareil d’origine affiche un envoi confirmé. Dans les paramètres, ouvre **Données en attente** et confirme les opérations souhaitées si nécessaire. Sur l’appareil principal, associe le navigateur au même classeur et utilise le bouton d’actualisation.

## Version 30 · Vérifier les modifications et compléter les captures

### Retirer les essais d’un navigateur

Ferme les anciens onglets de ShinyDex. Sur le navigateur qui contient les essais, ouvre [Données en attente](https://hawaryou.github.io/test/shiny-dex/?v=33#pending), accessible aussi depuis **Paramètres → Google Sheets**.

- Clique sur **Retirer** pour un seul dossier, coche plusieurs dossiers puis **Retirer la sélection**, ou utilise **Tout retirer**. Relis le détail avant de confirmer. Une capture reste liée à ses métadonnées et une shasse à ses phases en attente.
- Le retrait est local. Une sauvegarde de sécurité est créée dans les paramètres. Les modifications récentes retrouvent leur valeur précédente. Une ancienne valeur manquante sera récupérée lors de la lecture du classeur. Une opération déjà reçue par Google reste dans le classeur.
- Tu peux associer le navigateur avant ou après le tri. L’association, la relecture, le rechargement et le retour du réseau laissent les opérations en attente. Quand la liste est correcte, clique sur **Envoyer les données restantes** et confirme. Les imports locaux sont indiqués séparément et restent sur l’appareil.
- Quand la file est vide, les nouvelles saisies faites en ligne sur un appareil associé repartent automatiquement. Coche **Toujours demander mon accord avant l’envoi** dans les paramètres pour garder un contrôle manuel. En cas de conflit entre onglets, recharge la page qui n’est plus à jour.

### Compléter les dates et les lieux

Dans le Living Dex, ouvre [Dates et lieux](https://hawaryou.github.io/test/shiny-dex/?v=33#corrections) ou sélectionne un Pokémon puis **Modifier les dates et lieux**. Filtre par jeu, numéro, Pokémon ou surnom, puis choisis **Sans date**, **Sans lieu** ou **À compléter**. Chaque exemplaire dispose de sa propre ligne. Les suggestions de lieux dépendent du jeu et la saisie libre reste disponible. Tu peux modifier plusieurs lignes et changer de filtre avant de cliquer sur **Enregistrer**.

La date de capture reste vide si seul le lieu est renseigné. Une date existante peut être remplacée par une autre date valide. La fiche historique et sa quantité sont conservées. Pour une fiche groupée, les champs du journal et des métadonnées correspondent au premier exemplaire. Les différences des autres exemplaires sont conservées dans la feuille d’organisation, sous la clé `copies30.` suivie de l’identifiant. Le calendrier, le journal et l’export CSV en tiennent compte.

Le site reste compatible avec Apps Script 26. Les informations de contrôle et de restauration de la file restent dans le navigateur.


## Version 29 · Choisir un lieu, suivre les phases et prévoir des évolutions

### Trouver une route

Dans [Routes et lieux → Meilleurs lieux](https://hawaryou.github.io/test/shiny-dex/?v=33#best), choisis les espèces absentes du stock actuel, ta liste de cibles ou une sélection libre. Filtre par version et méthode. L’option **Au moins deux espèces recherchées ensemble** limite les résultats aux rencontres multi-cibles. Le premier choix mène au détail et **Préparer** ouvre la bonne table avec les espèces déjà cochées.

Le classement additionne les taux d’apparition pour une seule combinaison de jeu, lieu, méthode et conditions. Pour chaque lieu d’une version, la meilleure combinaison est retenue. Les égalités sont départagées par le nombre d’espèces recherchées. Les taux variables restent hors classement. Les Safaris des Amis configurés dans des shasses X et Y sont repris avec leurs deux ou trois emplacements connus. Vérifie-les avant de repartir. Les tables de première génération, les cadeaux, les rencontres fixes et les verrous identifiés sont écartés. Le classement reste tributaire des données de l’atlas.

### Compter les phases

Dans [Mes shasses](https://hawaryou.github.io/test/shiny-dex/?v=33#hunts), valide l’espèce réellement attrapée avec **Shiny obtenu !**. Pour un shiny hors cible, **Continuer avec le total** est présélectionné. Si l’une de tes cibles est attrapée, tu peux conserver le total pour les autres, clore la sortie ou les relancer à zéro. Une correction du total ne peut pas retirer des rencontres déjà attribuées à une phase validée.

Par exemple, une première capture après 130 rencontres, une autre à 150 et la dernière à 155 donnent trois fiches de 130, 20 et 5 essais. **Voir les phases** affiche le détail, le cumul et les durées. Les compteurs terminés sont accessibles dans [Historique](https://hawaryou.github.io/test/shiny-dex/?v=33#archives). Si tu modifies une fiche dans le journal, les relevés d’origine restent dans l’historique.

### Maintenir l’écran allumé

Le bouton **Écran allumé** demande au navigateur de maintenir l’affichage pendant un chrono actif sur la page des compteurs ou en mode agrandi. Le choix reste sur l’appareil. La mise en pause de tous les chronos visibles, la sortie de la rubrique ou le passage en arrière-plan libère la demande. ShinyDex la renouvelle au retour si le chrono est actif. Le système peut la refuser ou l’interrompre. Le bouton indique son état. [Documentation Screen Wake Lock](https://developer.mozilla.org/fr/docs/Web/API/Screen_Wake_Lock_API).

### Préparer une évolution

Dans [Living Dex → Évolutions](https://hawaryou.github.io/test/shiny-dex/?v=33#evolutions), utilise **Prévoir**, puis **Mon plan**. Le calcul conserve au moins un exemplaire de chaque forme renseignée et déduit les réservations déjà faites. Les fiches qui regroupent plusieurs formes et les lots réservés à l’échange sont écartés. Les choix sont recalculés d’après le stock. Une réservation qui devient impossible est signalée. **Retirer** libère le doublon.

Seul le plan est enregistré. Il ne modifie aucune capture. Les indications de niveau, d’objet, de sexe et de forme sont des repères communs à plusieurs jeux. Vérifie les conditions dans ta version avant de faire évoluer un Pokémon. Les données locales viennent des [tables d’évolution de PokéAPI](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_evolution.csv), des formes et des libellés français associés, sous [licence et mentions PokéAPI](./atlas-v27/LICENSE-PokeAPI.txt).

Le protocole Apps Script 26 reste compatible. Les phases et le plan utilisent la file d’envoi existante et les clés `hunt27.`, `phase29.` et `evolutionPlan29` de la feuille d’organisation. Aucun redéploiement du script n’est nécessaire.

## Version 28 · Navigation et interface

- Sur ordinateur, le menu regroupe **Ma collection** et **Shasse**. Sur téléphone, les cinq raccourcis du bas donnent accès à l’accueil, au Dex, aux shasses, aux lieux et au journal. Le menu en haut à gauche ouvre les autres rubriques.
- La loupe, **Ctrl + K** ou **⌘ + K** permettent de rechercher un Pokémon par nom ou numéro et de retrouver une rubrique. Les flèches déplacent la sélection et **Entrée** ouvre le résultat.
- Dans le [Living Dex](https://hawaryou.github.io/test/shiny-dex/?v=33#pokedex), ouvre une fiche pour comparer l’apparence shiny et normale, vérifier une famille, ajouter une cible ou trouver les lieux de rencontre.
- Le bouton **+** ouvre la [saisie rapide](https://hawaryou.github.io/test/shiny-dex/?v=33#quickcapture). Le lieu et la Poké Ball sont facultatifs. Les valeurs en cours de saisie restent disponibles quand tu changes de rubrique dans le même onglet. Une annulation ou un enregistrement efface le brouillon.
- Le [journal](https://hawaryou.github.io/test/shiny-dex/?v=33#captures) permet de retrouver une capture par espèce, surnom, lieu, jeu, méthode ou favori. Il regroupe aussi les doublons, le calendrier et les records.
- Dans [Mes shasses](https://hawaryou.github.io/test/shiny-dex/?v=33#hunts), **Agrandir** isole un seul compteur. La barre d’espace ajoute une rencontre et **Échap** revient aux compteurs. Depuis l’accueil, un clic sur une sortie active ouvre directement ce mode. Les shasses terminées se retrouvent dans [Historique](https://hawaryou.github.io/test/shiny-dex/?v=33#archives).
- Dans [Probabilités](https://hawaryou.github.io/test/shiny-dex/?v=33#probabilities), **Calculer mes chances** ouvre le calculateur. Les résultats se lisent sous forme de fiches sur petit écran.
- Les [paramètres](https://hawaryou.github.io/test/shiny-dex/?v=33#settings) regroupent Google Sheets, les thèmes Clair, Sombre et Galaxie, les illustrations et les sauvegardes. La synchronisation conserve le protocole Apps Script 26. Aucune migration du classeur n’est nécessaire.

La rubrique « Jeux à platiner », ses raccourcis et les badges liés à ces objectifs ont été retirés. Les anciens objectifs restent dans les données enregistrées. Pokémon Platine reste disponible comme version de jeu et le niveau de médaille Platine reste indépendant des objectifs.

La police Plus Jakarta Sans est servie localement sous [licence SIL OFL 1.1](./LICENCE-Jakarta.txt).

## Version 27 · Routes, shasses multi-cibles et collection

### Sur une route

1. Dans [Routes & lieux](https://hawaryou.github.io/test/shiny-dex/?v=33#atlas), choisis une version, une zone, le type de rencontre et les conditions. La liste donne les espèces, les niveaux connus et la part de chaque espèce dans les rencontres correspondantes.
2. Coche une ou plusieurs espèces. **Manquantes** sélectionne celles qui ne sont pas dans ton stock. Le compteur est commun à toute la sortie. Choisis la technique de shasse, les bonus et un éventuel compteur de départ.
3. Dans [Mes shasses](https://hawaryou.github.io/test/shiny-dex/?v=33#hunts), un clic sur **+1** ajoute une rencontre quel que soit le nombre de cibles. En mode Hordes, il ajoute une horde. Tu peux corriger le total ou annuler le dernier clic. Mets le chronomètre en pause quand tu arrêtes de jouer, y compris si tu quittes l’application. La cadence exclut le compteur de départ et les changements réalisés en pause.
4. Appuie sur **Shiny obtenu !**, choisis l’espèce réellement attrapée, précise sa forme et sa date puis valide. Tu peux aussi sélectionner une autre espèce du lieu ou un shiny inattendu. Une seule fiche rejoint le journal. Coche la relance pour créer une nouvelle sortie à zéro avec les cibles restantes. **Terminer sans capture** conserve la sortie dans l’historique.
5. Pour reprendre le même lieu plus tard, utilise **Relancer** dans l’historique des shasses. Pour partir d’une espèce, utilise [Où le shasser ?](https://hawaryou.github.io/test/shiny-dex/?v=33#where) ou sa fiche du Living Dex.

### Safari des Amis et saisie libre

Dans **Mes shasses → Safari des Amis**, choisis X ou Y, le type du Safari et les deux premiers emplacements. Ajoute le troisième s’il est débloqué. La liste des espèces disponibles se règle indépendamment des cibles. Avec trois emplacements actifs et deux espèces cochées, les cibles couvrent deux rencontres sur trois. Un nom d’ami est facultatif.

La **Saisie libre** fonctionne pour toutes les entrées du catalogue. Renseigne ton lieu et les espèces à suivre. Lorsque la répartition des espèces manque, tu peux saisir tes propres taux facultatifs, en pourcentage, pour cette sortie. Leur total peut être inférieur à 100 %. Si une cible n’a pas de taux connu, aucune part globale n’est déduite. Les valeurs personnelles sont identifiées sur le compteur.

### Lecture des taux et couverture

- L’atlas recense 5 171 couples version et lieu pour 46 entrées sur les 53 du sélecteur. Les extensions sont comptées séparément. Sur 29 299 tables de rencontres, 26 309 proposent des pourcentages, réparties sur 39 entrées. Le Safari des Amis se configure en plus de ces tables.
- Une table représente une seule combinaison de version, zone, méthode et conditions. La météo, l’heure, les objets, la progression, les événements ou les variantes locales peuvent modifier les rencontres. Certaines combinaisons manquent. Les listes sont partielles, en particulier pour les rencontres spéciales et les mondes ouverts.
- **Variable** indique qu’aucun pourcentage fixe fiable n’est disponible dans cette table. C’est notamment le cas des listes par zone d’Écarlate, Violet et Z-A. GO, HOME, Pokopia, Champions, Vents, Vagues et la catégorie Autre jeu / événement n’ont pas de table de lieux intégrée.
- Le taux d’apparition est la part de l’espèce parmi les rencontres correspondant à la sélection. Le taux shiny est la probabilité par essai de la technique retenue. L’indice de chance estime le cumul à paramètres constants sur des essais indépendants. Atteindre la moyenne ne garantit aucune capture.
- Le [répertoire Shiny Lock](https://hawaryou.github.io/test/shiny-dex/?v=33#locks) signale des rencontres documentées et reste partiel. Un cadeau et une rencontre sauvage d’une même espèce peuvent suivre des règles différentes.

### Collection et synchronisation

- **Living Dex → Familles** regroupe les lignées et leurs branches. **Formes** suit 288 variantes. Les captures Standard restent distinctes. Les fiches historiques qui citent plusieurs formes sont signalées pour vérification.
- **Mes captures → Doublons** réserve un exemplaire par forme connue. Tu peux marquer les surplus à échanger. Cette marque reste personnelle et laisse le stock inchangé. Les anciennes fiches qui regroupent plusieurs formes sont exclues des surplus.
- **Calendrier** utilise les dates renseignées et indique les fiches non datées. Le **Musée des records** réunit les extrêmes des compteurs, les probabilités connues, le temps actif et le meilleur jour.
- Le site conserve le protocole Apps Script 26. La feuille des shasses enregistre l’espèce de référence, puis l’espèce attrapée après validation. Les données complémentaires suivent la même file d’envoi, sous les clés `hunt27.` et `trade27.` de l’onglet **14 App · Organisation**. Une association valide est nécessaire pour synchroniser un appareil. Après le premier chargement en ligne, l’atlas est également disponible hors connexion dans les navigateurs qui autorisent sa mise en cache.

### Sources des tables et repères

Les liens de chaque table sont accessibles depuis le site. Les données locales sont regroupées par espèce et par conditions. Les pourcentages incomplets ne sont pas extrapolés.

- [PokéAPI](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv) et [licence et mentions](./atlas-v27/LICENSE-PokeAPI.txt) pour les rencontres, les noms et les lignées.
- [Scott’s Thoughts](https://github.com/Scotts-Thoughts/pokemon-data/tree/main/encounters/by_location) pour les remakes de Hoenn et Alola.
- Altissimo pour [Let’s Go](https://github.com/Altissimo1/altissimo1.github.io/tree/main/Main-Series/javascript/LGPE) et les [points de rencontre de Hisui](https://altissimo1.github.io/Supplementary-Series/Legends/Legends-Arceus/Pokemon/index.html).
- [EncounterTableGenerator](https://github.com/Admiral-Fish/EncounterTableGenerator/tree/master/Gen8/bdsp) et [PKHeX](https://github.com/kwsch/PKHeX/tree/master/PKHeX.Core/Resources/legality/wild) pour les rencontres de Sinnoh et les listes de zones récentes.
- [Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/Friend_Safari) pour le Safari des Amis, [Poképédia](https://www.pokepedia.fr/Shiny_Lock) et [Pokébip](https://www.pokebip.com/page/jeux-video/dossier-shasse/informations-5G) pour les verrous.

## Version 26 — Synchronisation de la collection

Le site et le projet Apps Script du classeur sont reliés. Le site affiche par défaut un thème clair, avec une couleur par indicateur et par génération. Les thèmes sombre et galaxie restent disponibles dans les paramètres.

### Associer un téléphone ou un ordinateur

1. Sur l’appareil à connecter, ouvre **Paramètres & sauvegarde → Google Sheets**. Si c’est ton navigateur personnel, tu peux cocher **Mémoriser ce navigateur personnel pendant 90 jours**. Clique sur **Associer cet appareil** et garde la page ouverte.
2. Sur ordinateur, ouvre le classeur avec un compte qui peut le modifier. Dans **✨ Shiny Dex → Associer un appareil**, saisis le numéro affiché sur ton appareil et confirme après vérification. Il expire au bout de dix minutes. Si le menu manque, actualise le classeur.
3. Reviens dans l’onglet initial et clique sur **Terminer la connexion**. Vérifie le nombre de captures et la date du dernier échange. Ouvre **Données en attente** pour décider des envois.

L’association est propre à chaque navigateur. Sans mémorisation, l’accès expire après 12 heures au maximum et prend fin dès que tu fermes ou recharges l’onglet. Sur iPhone, si tu utilises le raccourci de l’écran d’accueil, lance l’association depuis ce raccourci.

### Contrôler une synchronisation

- **Tester l’API** vérifie que le serveur répond. Seule l’association permet de lire ou de modifier le journal en ligne.
- **Relire le classeur** récupère les données de Google Sheets et conserve tes modifications locales en attente.
- En cas de coupure, vérifie les changements dans **Données en attente** à la reconnexion. Choisis ensuite **Envoyer les données restantes** et confirme. Garde les données du navigateur jusqu’à confirmation.
- **Vérifier l’écriture** écrit et relit une ligne de diagnostic dans `12 App · Opérations`. Les captures et les compteurs restent intacts.
- **Déconnecter cet appareil** révoque l’accès du navigateur. Le menu **✨ Shiny Dex → Déconnecter tous les appareils** du classeur révoque tous les accès. Les copies locales restent disponibles.

### Données et maintenance

La première synchronisation conserve une sauvegarde locale de la collection avant de charger le journal. Le site rapproche les captures par identifiant et garde les opérations en attente jusqu’à confirmation. Les données de connexion sont exclues des exports. Seule l’option de mémorisation conserve la clé du navigateur entre deux visites.

Le site distribue déjà une [copie historique publique](./snapshot.js) de 285 captures, soit 347 exemplaires, pour afficher la collection dès la première ouverture. Les nouvelles données du classeur ne sont pas publiées automatiquement sur GitHub.

Le serveur [ShinyDexAPI.gs](./ShinyDexAPI.gs) reçoit les requêtes de l’application sur le déploiement Web existant. Toute évolution du script doit être publiée dans Apps Script en modifiant le déploiement existant et en choisissant une nouvelle version. Le script de saisie rapide et le menu du classeur sont conservés dans `Code.gs`. Les sauvegardes quotidiennes Drive sont facultatives et indépendantes de la synchronisation.

## Historique des versions

Les rubriques ci-dessous décrivent les versions précédentes. Certaines fonctions expérimentales ont depuis été retirées de l’interface. Pour la connexion à Google Sheets, utilise les instructions de la version 26 ci-dessus.

## Version 23 — Probabilités Shiny en tableau comparatif (29 décembre 2026)

L'onglet « Probabilités Shiny » présente **désormais un tableau en priorité**, plutôt qu'un assistant obligatoire en quatre écrans. Cette présentation est inspirée des synthèses du classeur historique « Shiny living dex.xlsx » (shinies par méthode, moyennes de tentatives et statistiques par jeu). Le classeur retrouvé ne contenait pas une matrice complète de probabilités théoriques : les données de taux viennent du moteur documenté de la version 21, non du classeur personnel.

**Fonctions :**
- Matrice de **200 lignes** couvrant les jeux du catalogue où au moins une méthode est définie, avec sept colonnes : jeu, technique, chance sans bonus, avec Charme Chroma seul, scénario de bonus maximal, conditions et bouton Détails.
- Filtres interactifs par génération (G1–G9), jeu, méthode et recherche libre ; **48 lignes initialement** avec affichage progressif.
- Groupes par génération, couleurs douces pour la lisibilité, en-têtes figés, deuxième colonne « Technique » figée lors du défilement horizontal. Le tableau est défilable au doigt sur iPhone.
- En touchant **Détails**, une fenêtre présente les taux, unités de vérification, précautions, bonus et sources spécifiques à la méthode.
- Bouton **Calculer mes chances** dans cette fenêtre, qui ouvre l'ancien assistant en 4 étapes, prérempli avec le jeu et la méthode sélectionnés ; un bouton permet de revenir immédiatement au tableau.
- Export **CSV compatible Excel** des lignes filtrées, avec pourcentages explicitement étiquetés. Les valeurs sont des probabilités, pas des taux observés sur la collection.
- Encadré repliable **Mes statistiques de shasse** : décompte des captures par méthode et moyenne des tentatives uniquement sur les captures avec compteur, selon la logique du classeur d'origine.
- Encadré repliable expliquant comment lire « ≈ 1 / 512 » et pourquoi un bonus de chaîne ne s'applique pas à toute une chasse sans conditions constantes.

**Sécurité des données :** le tableau ne modifie aucune capture ni aucune donnée Google Sheets. L'export est local. Les cas où un taux universel ne peut pas être confirmé restent marqués « Variable » ; les bonus maximaux ne sont jamais présentés comme des taux de base.

**Validation locale :** génération de la table, affichage de 48 lignes initiales, filtre G6 et export de 30 lignes, fenêtre de détail Masuda pour Pokémon Violet, passage direct à l'assistant guidé prérempli. Le cache hors ligne passe à **v24**. Le rendu réel en Safari ou sur l'application installée reste à tester.


## Version 21 — Probabilités Shiny, assistant en quatre étapes (28 décembre 2026)

**Nouvel onglet :** Probabilités Shiny (barre latérale + barre de navigation mobile). L'application présente quatre écrans successifs : **1. Jeu → 2. Méthode de shasse → 3. Bonus et tentatives → 4. Résultats expliqués**. Les étapes précédentes restent accessibles depuis la progression ; rien n'est écrit dans Google Sheets pendant la simulation.

**Fonctionnement :**
- Jeu : choisir la version dans les 53 titres du catalogue (les titres non disponibles sont exclus des choix), ou reprendre directement le compteur d'une chasse active.
- Méthode : une sélection adaptée au jeu (rencontres, resets, œufs/Masuda, Hordes, Safari des Amis, pêche, Poké Radar, Navidex, SOS, combos Let's Go, Dynamax, apparitions massives, Ultra-Brèches, Méga-Dimension, etc.).
- Conditions : options spécifiques à la méthode (Charme Chroma, palier de chaîne, Leurre, recherche Pokédex, sandwich, nombre de Pokémon vérifiés…). Le modèle n'applique pas les bonus non valides pour le jeu.
- Résultat : taux approximatif pour une vérification admissible, pourcentage associé, probabilités de **voir au moins un shiny** et de n'en voir aucun en N vérifications, nombre d'essais pour atteindre 50 % et 90 % de probabilité, graphique de progression, explications et liens vers les sources.
- Formule : **P(au moins un shiny en N essais) = 1 − (1 − p)^N**, pour un taux p constant et des vérifications indépendantes. Les taux de chaînes qui changent au fil du temps ne doivent pas être appliqués à toute une chasse comme s'ils étaient constants.

**Mécaniques documentées :** taux de base 1/8192 en G2–G5 et 1/4096 dès G6 ; Masuda G4/G5/G6+, avec particularité reproduction G8/G9 ; Safari des Amis ; pêche à la chaîne (20 maximum) ; SOS (et réinitialisation de chaîne à 255 en Soleil/Lune) ; Let’s Go (combo appliqué seulement au prochain spawn de l'espèce enchaînée) ; Dynamax Aventures 1/300 ou 1/100 par Pokémon contrôlé ; remakes Sinnoh (Charme actif sur œufs uniquement, Poké Radar, Souterrain) ; Hisui (recherche, vagues normales/multiples) ; Écarlate/Violet (sandwichs et apparitions massives) ; Z-A et Méga-Dimension ; Poké Radar X/Y (probabilité d'une case scintillante ; pas du taux naturel) ; Ultra-Brèches des jeux Ultra-Soleil/Ultra-Lune pour Pokémon ordinaires.

**Précaution supplémentaire :** dans HeartGold/SoulSilver, le Poké Radar du jeu principal n'est pas proposé comme dans Diamant/Perle/Platine (une version distincte existe sur Pokéwalker).

**Cas volontairement non chiffrés automatiquement :** Pokémon GO (espèce/événement), raids événementiels, Navidex (niveau de recherche et bonus aléatoires), transferts, éventuels Pokémon shiny-lock, jeux encore indisponibles. Le joueur peut utiliser un taux personnalisé depuis une source qu'il a vérifiée, mais l'assistant exige une saisie explicite : aucun taux arbitraire n'est prérempli. Le calcul ne donne **pas** la probabilité d'apparition de l'espèce cible, mais celle qu'une vérification **déjà éligible** soit chromatique.

**Sources :** [Bulbapedia Shiny](https://bulbapedia.bulbagarden.net/wiki/Shiny_Pok%C3%A9mon), [Masuda](https://bulbapedia.bulbagarden.net/wiki/Masuda_method), [Safari](https://bulbapedia.bulbagarden.net/wiki/Friend_Safari), [Pêche](https://bulbapedia.bulbagarden.net/wiki/Fishing), [Serebii SOS](https://www.serebii.net/ultrasunultramoon/sosbattles.shtml), [Ultra-Brèches](https://www.serebii.net/ultrasunultramoon/ultrawormholes.shtml), [Let’s Go](https://www.serebii.net/letsgopikachueevee/shinypokemon.shtml), [Dynamax](https://www.serebii.net/swordshield/dynamaxadventures.shtml), [Sinnoh remakes](https://www.serebii.net/brilliantdiamondshiningpearl/shinypokemon.shtml), [Hisui](https://www.serebii.net/legendsarceus/shinypokemon.shtml), [Écarlate/Violet](https://www.serebii.net/scarletviolet/shinypokemon.shtml), [Z-A](https://www.serebii.net/legendsz-a/shinypokemon.shtml).

**Validation :** 53 jeux classés, 255 associations jeu/méthode parcourues sans erreur de calcul, 14 scénarios numériques vérifiés, et simulation du parcours quatre écrans, du Retour et du calcul Masuda + Charme Chroma dans Pokémon Violet : ~1/512,44 par œuf et ~63,2 % d'au moins un shiny en 512 œufs. Le cache PWA v22 contient les nouveaux scripts, styles et actifs. Il reste à tester le rendu sur un véritable iPhone/Android et les clics dans le site GitHub Pages publié.


## Version 20 — Mini-apps intelligentes sans nouveaux menus (28 décembre 2026)

La version v20 ajoute **un radar de chasse contextuel** et de nouveaux raccourcis intelligents aux pages déjà présentes. L'application conserve ses six rubriques principales : Accueil, Living Dex, Captures, Chasses, Jeux à platiner, Succès.

**Assistant de chasse (mini-app intégrée).**
- Accessible par un bouton dans Mes chasses ou dans le Living Dex, sans nouvelle entrée dans le menu principal.
- Trois idées de Pokémon encore absents de la collection, avec un filtre par génération et un bouton « Autres idées ».
- Par défaut, les recommandations diversifient les générations : une espèce de la génération la plus avancée, une espèce d'une génération moins complétée et une découverte surprise.
- Chaque proposition peut être ajoutée à **Mes cibles**, une liste de 16 Pokémon au maximum. Le choix est enregistré dans les données complémentaires `smartTargetsV20`, dans la file hors connexion, puis dans Google Sheets après activation du script et confirmation de la synchronisation.
- Recherche par nom ou numéro national, retrait d'une cible et indication si le Pokémon a été capturé depuis l'ajout à la liste.
- « Commencer » ouvre directement le formulaire de chasse existant, avec le Pokémon présélectionné ; le jeu et la méthode restent choisis par l'utilisateur.

**Aides contextuelles.**
- L'accueil présente **une seule action prioritaire** : synchronisation en attente, chasse active, prochain objectif Platine ou liste de cibles.
- La rubrique Jeux à platiner suggère des objectifs personnels rapides **supérieurs au nombre d'espèces déjà possédées** dans le jeu sélectionné. Choisir un palier ne l'enregistre pas automatiquement : il faut encore confirmer avec « Enregistrer ».
- La saisie rapide signale lorsqu'une espèce existe déjà. Si le même Pokémon est déjà capturé dans le même jeu, l'ajout demande confirmation, sans interdire les exemplaires supplémentaires volontaires.

**Limites honnêtes.** Les suggestions ne vérifient **ni la disponibilité du shiny dans un jeu particulier ni les méthodes de chasse possibles**. Elles reposent exclusivement sur le Pokédex et les captures enregistrées. Les cibles et options supplémentaires ne sont synchronisées avec Sheets qu'après activation d'Apps Script ; avant cela, elles restent locales avec une file d'envoi.

**Tests isolés :** 9 vues sans erreur de génération, compilation des 8 fichiers JavaScript, 3 propositions effectivement absentes de la collection, ajout/retrait et mise en attente locale des cibles, formulaire de chasse prérempli, refus et acceptation d'un doublon volontaire, paliers Platine adaptés à Pokémon Lune (77 espèces), les 285 captures historiques conservées. Les 17 ressources de la PWA figurent dans le cache v20. Le rendu iPhone réel et la synchronisation Apps Script en production ne sont pas attestés.


## Version 18 — Interface collector et progression par génération (28 décembre 2026)

La refonte utilise une nouvelle feuille de styles design-v18.css, appliquée en dernier. Les six rubriques simples, les captures, les chasses, les badges et les objectifs Platine sont conservés. Les boutons sont adaptés au tactile, le focus clavier est visible et la préférence de réduction des animations est respectée.

**Pokédex par génération :** les neuf cartes Kanto à Paldea sont visibles dans le Living Dex et sur l'accueil. Chaque carte indique les espèces shiny distinctes obtenues, le total, le pourcentage à une décimale et une barre de progression. Une sélection filtre le Pokédex et met à jour son grand indicateur ; « Toutes les générations » revient à la vue nationale.

**Calcul :** complétion = 100 × (espèces shiny distinctes obtenues dans la génération ÷ espèces totales de cette génération). Les doublons et les exemplaires supplémentaires ne comptent pas deux fois.

Sur l'instantané historique préchargé (285 captures ; les taux peuvent évoluer après synchronisation Google Sheets) :

| Génération | Obtenus | Total | Complétion |
|---|---:|---:|---:|
| Kanto (G1) | 58 | 151 | 38,4 % |
| Johto (G2) | 33 | 100 | 33,0 % |
| Hoenn (G3) | 53 | 135 | 39,3 % |
| Sinnoh (G4) | 14 | 107 | 13,1 % |
| Unys (G5) | 24 | 156 | 15,4 % |
| Kalos (G6) | 13 | 72 | 18,1 % |
| Alola (G7) | 41 | 88 | 46,6 % |
| Galar · Hisui (G8) | 49 | 96 | 51,0 % |
| Paldea (G9) | 0 | 120 | 0,0 % |

**Tests isolés :** 8 vues et 7 scripts se chargent sans erreur ; 9 cartes générées et sélections G1/G9 testées ; ajouter une espèce manquante de Kanto fait passer 58/151 à 59/151, un doublon ne change pas la progression ; les 285 captures historiques restent intactes pendant la simulation. Les 15 ressources de la PWA sont présentes dans le cache actualisé v19.

**Reste à valider sur appareil :** rendu tactile iPhone/Android et synchronisation réelle Google Sheets après activation d'Apps Script. Les simulations ne prouvent pas ces deux comportements en production. Aucune écriture n'a été effectuée dans le Google Sheets de production pendant ces essais.


## ShinyDex Essentiel — refonte du 28 décembre 2026

**Objectif : une application Living Dex claire, sans accumulation d'outils expérimentaux.**

L'interface conserve **six rubriques principales** : Accueil, Living Dex, Mes captures, Mes chasses, Jeux à platiner, Succès & badges. **Paramètres & sauvegarde** reste accessible depuis le menu et l'icône de profil. Le bouton + ouvre une saisie courte.

**Données conservées :** 1 025 espèces du Pokédex G1–G9, les 285 captures historiques et 347 exemplaires préchargés, les méthodes, les compteurs actifs, les métadonnées et les informations du classeur. Les 298 badges sont conservés, mais seulement 24 sont affichés initialement, avec recherche et pagination. La saisie détaillée reste accessible en modifiant une capture.

**Jeux à platiner :** chaque jeu compte les espèces shiny distinctes effectivement capturées dans ce titre. L'utilisateur fixe un objectif personnel de 1 à 1 025 espèces ; lorsqu'il l'atteint, il reçoit le statut Platine et le badge Diamant « Platine · [Jeu] ». Le réglage est sauvegardé dans les données complémentaires de ShinyDex et peut être retiré sans toucher aux captures.

**Précision essentielle :** le platine est un objectif personnel et NON la complétion officielle des Pokémon shiny disponibles dans le jeu. Le catalogue source ne fournit pas de liste exhaustive et vérifiée des Pokémon légalement chassables par titre ; aucun pourcentage officiel n'est inventé.

**Suppression du superflu dans l'interface :** carte décorative des régions, atelier vidéo, Bingo, chronologie et pages de statistiques redondantes, galerie et poster séparés, widgets non natifs, laboratoires et guides spécialisés, recherches multiples et diagnostics complexes. Les fichiers d'origine et les données de ces fonctionnalités ne sont pas effacés ; ils ne sont simplement plus chargés ni présentés.

**Optimisation technique :** sept scripts JavaScript sont chargés au lieu de 28. Les styles spécifiques sont regroupés dans slim-v15.css. Le service worker met en cache uniquement les ressources nécessaires, ainsi que les sprites PokéAPI consultés auparavant. Le stockage local et la file de synchronisation Google Sheets sont conservés.

**Limites de validation :** les simulations ont couvert les écrans, la saisie rapide et le déblocage du badge Platine sans modifier le classeur de production. Le rendu iPhone réel et les envois Apps Script en production restent à valider après installation et déploiement du script serveur.

## Copie de collection préchargée (sans Apps Script)

Depuis le **15 novembre 2026**, `snapshot.js` charge directement **285 entrées historiques**, représentant **347 exemplaires** et **124 997 tentatives renseignées**. Cette copie a été générée depuis l'onglet `02 Journal de chasse` du Google Sheets existant.

- Elle est **publique**, car le dépôt GitHub Pages est public ; les données incluses se limitent aux numéros, jeux, méthodes, tentatives, quantités, statut du Charme Chroma, dates et formes. Aucun identifiant d'authentification, token ou note personnelle n'est inclus.
- Elle est chargée automatiquement en mémoire locale lors de la première ouverture, même sans Apps Script.
- L'historique intégré n'est **jamais mis en file d'écriture**, car il se trouve déjà dans Google Sheets.
- Les nouvelles captures et les compteurs enregistrés en mode local attendent ta confirmation explicite après association avant de partir vers Google Sheets.
- Le journal en ligne conserve les identifiants historiques `SH-0001` à `SH-0285`. Après une modification dans le classeur, utilise **Relire le classeur** dans l’application.

### Utilisation sur iPhone

Ouvre le lien dans **Safari** → bouton **Partager** → **Sur l'écran d'accueil**. La PWA s'ouvre comme une application, avec menus adaptés au tactile. Les fichiers d'interface sont conservés hors ligne via un service worker. Les données précédemment chargées restent en cache local, mais les **sprites distants peuvent manquer** si l'iPhone est hors réseau.

### Sauvegarde, restauration et confidentialité

- Le **journal Google Sheets original** est la source de vérité pour les captures. Ne le supprime pas.
- Les nouveaux onglets `08 App · Métadonnées`, `09 App · Chasses`, `10 App · Objectifs`, `11 App · Événements`, `12 App · Opérations`, `13 App · Souhaits` existent dans le même classeur.
- À chaque écriture, l'API utilise un identifiant d'opération pour éviter les doublons lors des répétitions de connexion.
- Une modification hors ligne reste dans le navigateur jusqu'à **confirmation de l'opération** ; ne vide pas ses données locales tant que la file d'attente n'est pas vide.
- L’application envoie les requêtes authentifiées par POST au déploiement prévu dans `core.js`. La clé ne figure pas dans les liens. Associe uniquement tes propres appareils.
- Les images proviennent de la bibliothèque [PokéAPI Sprites](https://github.com/PokeAPI/sprites).
- Les exports Pokémon Element SH sont des fichiers **à traiter manuellement** : aucune API d'écriture officielle n'a été vérifiée.

## Matrice des 48 options

| # | Fonction | Statut |
|---:|---|---|
| 1 | Galerie de 1 025 Pokémon | ✅ |
| 2 | Sprites animés, selon disponibilité | ✅ (facultatif, images externes) |
| 3 | Pokémon manquants en gris | ✅ |
| 4 | Décors différents par génération | ◐ accents et pastilles uniquement |
| 5 | Thèmes clair / sombre / galaxie | ✅ |
| 6 | Progression circulaire par génération | ✅ anneau global + mini-anneaux par région |
| 7 | Familles évolutives | ✅ chargement à la demande depuis PokéAPI |
| 8 | Filtres génération, type, statut | ✅ (type : connexion PokéAPI) |
| 9 | Recherche prédictive | ◐ recherche instantanée ; sélection de capture par liste |
| 10 | Cartes de légendaires et fabuleux | ◐ effet distinctif sur une sélection vérifiée de numéros nationaux |
| 11 | Ajout rapide accessible partout | ✅ |
| 12 | Recherche par nom ou n° national | ✅ |
| 13 | Image dynamique lors de la saisie | ✅ aperçu shiny lors de la sélection |
| 14 | Jeu et méthode mémorisés | ✅ |
| 15 | Enregistrer puis saisir le suivant | ✅ |
| 16 | Photo personnelle | ◐ lien d'image stocké, transfert d'un fichier non implémenté |
| 17 | Poké Ball, surnom, sexe, nature, lieu | ✅ |
| 18 | Doublons & quantités | ✅ |
| 19 | Shinies par méthode | ✅ |
| 20 | Tentatives par méthode | ✅ |
| 21 | Moyennes et médianes | ✅ |
| 22 | Records de chasse | ✅ minimum, médiane, maximum, record personnel |
| 23 | Statistiques par jeu | ✅ |
| 24 | Générations comparées | ✅ |
| 25 | Stats hebdo / mensuelles / annuelles | ✅ vues hebdo / mensuelles / annuelles et export mensuel |
| 26 | Évolution de la collection depuis 2016 | ✅ année par année |
| 27 | Comparer avec/sans Charme Chroma | ✅ tableau des chasses, tentatives et moyennes par statut du charme |
| 28 | Probabilités théoriques | ◐ calculateur avec taux réglable |
| 29 | Formes Alola / Galar / Hisui | ✅ catalogue de variantes |
| 30 | Distinction mâle / femelle | ✅ via métadonnées |
| 31 | Formes alternatives | ✅ catalogue |
| 32 | Méga-Évolutions et formes spéciales | ◐ dépend du catalogue des 288 variantes |
| 33 | Shiny-lock | ◐ notes disponibles ; liste vérifiée non complète |
| 34 | Besoin d'exemplaires pour évolutions | ◐ famille affichée + nombre d'espèces encore absentes |
| 35 | Boîte Pokémon HOME | ✅ champ par capture |
| 36 | Possédé / évolué / échangé / perdu | ✅ |
| 37 | Compteur +1 / +5 / +10 | ✅ |
| 38 | Plusieurs chasses simultanées | ✅ |
| 39 | Multiplicateur pour les hordes | ✅ |
| 40 | Sessions et durées | ◐ date de début, résultats et événements ; chronométrage à compléter |
| 41 | Objectifs personnalisés | ✅ |
| 42 | Cible aléatoire | ✅ |
| 43 | Jeux & méthodes possibles par Pokémon | ☐ base de disponibilité à construire |
| 44 | Shinies ratés | ✅ événement d'échec et chasse terminée |
| 45 | Carte de collection partageable | ✅ export PNG |
| 46 | Récompenses virtuelles | ✅ |
| 47 | Rapport mensuel | ◐ génération manuelle, sans programmation automatique |
| 48 | Synchronisation Pokémon Element SH | ☐ non disponible sans interface d'import autorisée (export CSV proposé) |

**Légende :** ✅ disponible ; ◐ disponible en partie ; ☐ à développer, **non annoncé comme terminé**.

## Architecture

- `index.html` : structure d'application
- `styles.css` : thème graphique responsive et design mobile
- `catalog.js` : catalogue public sans historiques privés
- `core.js` : modèles, statistiques, cache local et synchronisation
- `app.js` : affichage du Pokédex, fiches, objectifs, compteurs, cartes
- `ShinyDexAPI.gs` assure la lecture du classeur, l’association des appareils et la confirmation des écritures.
- `manifest.webmanifest`, `sw.js`, `icon.svg` : installation PWA / service worker


## Fonctions 49 à 88 — ShinyDex Plus v8

Depuis la version v7, l’onglet **Plus** de la barre de navigation iPhone ouvre une page d’accueil dédiée aux huit nouveaux outils. Les scripts sont préchargés pour que l’interface soit utilisable hors ligne après une première ouverture en ligne.


Les nouvelles pages sont disponibles dans le menu **Collection avancée** et **Outils avancés**. Les paramètres modifiés avant la connexion au serveur sont conservés sur cet appareil puis synchronisés avec le nouvel onglet **14 App · Organisation** lorsque la nouvelle API est installée.

| # | Fonction | État en v7 |
|---:|---|---|
| 49 | Boîtes Pokémon HOME de 30 cases, copies séparées et glisser-déposer | ✅ |
| 50 | Cartes retournables shiny / photo | ◐ (visuel normal à consolider) |
| 51 | Carte des régions | ◐ neuf tuiles régionales interactives, pas de carte géographique réelle |
| 52 | Effets lumineux shiny | ◐ scintillement discret des indicateurs |
| 53 | Tableau de bord personnalisable | ✅ quatre compteurs réordonnables et masquables |
| 54 | Formats compact, standard et grand | ✅ |
| 55 | Couleurs de thème | ◐ palette manuelle, sans lecture automatique du favori |
| 56 | Contraste, taille de texte, animations réduites | ✅ |
| 57 | Annuler une rencontre de compteur | ✅ historique limité aux dernières actions locales |
| 58 | Vibration et bip originaux | ✅ si le navigateur le permet |
| 59 | Compteur plein écran | ✅ sur appareils compatibles, overlay sinon |
| 60 | Sessions chronométrées avec pause / reprise | ✅ |
| 61 | Gestion des phases | ✅ |
| 62 | Chaînes SOS / Poké Radar et ruptures | ✅ compteur de chaîne générique |
| 63 | Lots d’œufs +5 / +30 | ✅ |
| 64 | Minuteur sandwich de 30 minutes | ✅ |
| 65 | Résolution des conflits multi-appareils | ◐ révision serveur pour les compteurs, les autres actions restent à consolider |
| 66 | Préréglages de chasse | ✅ pas de taux garantis : vérifier le jeu et les bonus |
| 67 | Baron shiny / Shalpha | ✅ |
| 68 | Marques, rubans, tailles | ✅ |
| 69 | Historique des transferts | ✅ |
| 70 | Parties distinctes par jeu / console | ✅ |
| 71 | Pokédex de DLC indépendants | ◐ listes personnalisées par numéros nationaux, pas de catalogue officiel prérempli |
| 72 | Collections de formes complexes | ◐ groupes ciblés depuis les formes déjà référencées |
| 73 | Besoin d'espèces pour une famille évolutive | ◐ suivi par espèce, copies par évolution à perfectionner |
| 74 | Album de photos | ◐ photos via URL, pas de transfert de fichiers intégré |
| 75 | Recherche par boîte et partie | ◐ vue par boîte, fiches de partie ; recherche globale à étendre |
| 76 | Shiny-lock par jeu et rencontre | ◐ quelques règles sourcées, liste non exhaustive |
| 77 | Carte thermique de 365 jours | ✅ |
| 78 | Probabilité cumulée indicative | ✅ selon un taux saisi manuellement |
| 79 | Tentatives par heure | ✅ sur tentatives et sessions chronométrées compatibles uniquement |
| 80 | Phases de malchance | ◐ phase maximum suivie |
| 81 | Shinies par type Pokémon | ✅ après chargement manuel des données PokéAPI |
| 82 | Moyenne mobile de capture | ✅ basé sur dates enregistrées |
| 83 | Projection d'achèvement | ✅ indicative, masquée sans données récentes |
| 84 | Qualité du journal, champs incomplets | ✅ |
| 85 | Livre illustré PDF | ✅ via la fonction Imprimer / Enregistrer en PDF du navigateur |
| 86 | Profil partageable avec confidentialité | ◐ export HTML sélectif, sans hébergement public automatique |
| 87 | Carte Story Instagram 1080 × 1920 | ✅ |
| 88 | Historique de versions et restauration | ✅ en local (jusqu’à 8 sauvegardes) ; aucune restauration destructive dans Sheets |

Les fonctionnalités marquées ✅ dans cette section avaient été contrôlées par simulation lors de cette version. Voir les indications de la version 26 pour le service actuellement déployé.

### Remarques sur les données enrichies

Les champs Baron shiny, marques, rubans, taille, console et partie de jeu sont enregistrés dans les métadonnées associées à l'ID de la capture, sans modifier tes numéros nationaux. Un exemplaire peut être affecté à un emplacement HOME grâce à une notation \`B1:01@0\`, \`B1:02@1\` pour les doublons d'une même ligne. Les listes DLC, boîtes, sessions et paramètres sont enregistrés en JSON dans **14 App · Organisation** lorsque la synchronisation est activée.

Les informations shiny-lock décrivent **une rencontre et un jeu**, pas une impossibilité globale de l'espèce. Les calculs de probabilité sont statistiques, non prédictifs.


## ShinyDex v8 — Options sélectionnées (90 à 128)

Cette livraison ajoute 24 options demandées. Elles apparaissent dans **Plus** sur iPhone et dans le menu latéral sur ordinateur. Le catalogue d'origine, les 285 captures historiques, les 347 exemplaires et les statistiques déjà enregistrées ne sont pas réécrits.

| Option | Fonction | État v8 |
|---:|---|---|
| 90 | Assistant de chasse Légendes Pokémon : Z-A | ✅ compteurs de cycles, zones, méthodes et notes; pas de reconnaissance automatique |
| 91 | Planificateur Écarlate/Violet | ✅ suivi KO 30/60, sandwich, charme et contrôles de rencontres |
| 93 | Poké Radar | ✅ version, chaîne, record, resets; calcul des taux par patch laissé au guide de référence |
| 94 | Safari des Amis | ✅ fiches type, ami, 3 emplacements, rencontres |
| 95 | SOS Alola | ✅ chaîne et suivi indicatif des PP |
| 96 | Expéditions Dynamax | ✅ compteur d’expéditions, prises, routes et probabilités d'au moins un shiny |
| 97 | Shiny Living Form Dex | ◐ formes conservables du catalogue actuel et liens à des captures |
| 102 | Différences mâle/femelle | ◐ sélection de familles, à compléter |
| 103 | Détection de données incohérentes | ◐ règles prudentes, non exhaustives |
| 105 | Statistiques Full Odds | ✅ pour les captures où le statut est renseigné |
| 106 | Top chasses chanceuses/malchanceuses | ✅ uniquement si le taux personnel 1/N est saisi |
| 107 | Statistiques Poké Balls | ✅ pour les captures renseignées |
| 110 | Statistiques consoles | ✅ pour les captures renseignées |
| 112 | Rendement chronométré par méthode | ◐ tentatives/h et chasses abouties à partir des sessions, non comparable aux données historiques |
| 113 | Widget d’écran d’accueil | ◐ widget **dans la PWA**, pas widget natif iOS |
| 117 | Compteur vidéo / détection expérimentale | ◐ caméra locale + variation d’image + validation manuelle; **aucune détection shiny fiable** |
| 120 | Centre de synchronisation | ✅ File locale, erreurs, relance et export |
| 121 | Pokémon du jour | ✅ proposition stable du jour, modifiable |
| 122 | Défis hebdomadaires | ✅ progression suivie lorsque l'information est disponible |
| 123 | Niveau de dresseur virtuel | ✅ XP basé sur le journal et les objectifs |
| 124 | Musée des shiny favoris | ✅ collection de captures mises en vitrine |
| 125 | Frise chronologique | ✅ captures dont la date est renseignée |
| 127 | Bingo shiny 3×3 / 5×5 | ✅ grille manquants, cases validées par la collection |
| 128 | Rétrospective annuelle interactive | ✅ sélection d’année, statistiques et record |

### Sécurité, limites et synchronisation de la v8

- Les nouveaux écrans enregistrent leurs données dans le même mécanisme d'attente locale que la v7, puis dans le classeur via **14 App · Organisation** après installation et redéploiement du fichier **ShinyDexAPI.gs**.
- Les métadonnées du journal ont été étendues dans **08 App · Métadonnées**, colonnes AA:AD : probabilité 1/N explicitement saisie, conditions, heure de capture et méthode précise.
- Les versions anciennes du serveur sont remplacées par la version 26. Conserver le fichier de saisie rapide `Code.gs` et ses entrées de menu.
- Le site public ne contient que l'instantané préchargé des données de chasse déjà publié ; les nouveaux champs individuels ne sont pas ajoutés au dépôt.
- Les odds pour ZA, SV, SOS, Radar et Dynamax sont contextualisés. Les compteurs de cycles, apparitions et Pokémon capturés représentent des unités distinctes ; aucune conversion automatique abusive n'est appliquée.
- Safari/iOS ne permet pas de produire un widget natif du système depuis une simple PWA. La version proposée est une carte de compteur **dans l'application** ouverte depuis son icône d'accueil.
- L'atelier vidéo exige une permission de caméra ; le flux n'est pas envoyé à un serveur, et le compteur n'augmente que par appui manuel.
- **Tests à effectuer** : validation du formulaire sur iPhone, écriture réelle vers Apps Script une fois connecté, restauration sur deuxième appareil et cohérence des compteurs en cas d'éditions simultanées.


## Refonte graphique v9 — Observatoire chromatique

La v9 est une refonte **présentationnelle** : aucune ligne de capture n'est réécrite, aucun identifiant de capture n'est changé et la connexion Apps Script reste optionnelle tant qu'elle n'a pas été installée.

- **Accueil illustré** : vitrine de trois shinies du journal, grand titre, progression globale et raccourcis directs vers Pokédex, chasses, boîtes HOME et outils.
- **Barre latérale restructurée** : 5 entrées principales et 4 groupes repliables pour retrouver les 30 vues sans défiler dans une liste unique.
- **Répertoire d'outils** : 19 outils regroupés en 5 catégories, avec recherche instantanée et message quand aucun résultat ne correspond.
- **Pokédex** : meilleure distinction visuelle entre obtenu et manquant, bordures associées à la génération, cartes plus lisibles et compteurs récapitulatifs.
- **Journal sur téléphone** : tableau remplacé visuellement par des cartes avec libellés sur les petits écrans (les données et les boutons d'édition restent inchangés).
- **Navigation mobile** : accès rapide à l'ajout d'un shiny, bouton de recherche dans la barre supérieure, éléments tactiles plus confortables.
- **Modes sombre, clair et galaxie** : respectés et adaptés, avec prise en compte de la réduction des animations.
- **Hors connexion** : fichiers `design-v9.css` et `design-v9.js` inclus dans la nouvelle version du service worker `hawaryou-shinydex-v9`.

**Limites :** les contrôles de syntaxe et les références d'assets ont été validés à partir du dépôt GitHub, mais le rendu final n'a pas été inspecté visuellement sur un iPhone réel. Si la PWA conserve l'ancienne interface, l'ouvrir en ligne et actualiser après publication de GitHub Pages. L'API Apps Script et la synchronisation multi-appareils ne sont pas activées par la refonte graphique.

## ShinyDex v10 — 25 améliorations choisies

Cette version ajoute 16 vues. Elle conserve les captures historiques et le fonctionnement hors connexion. Les nouvelles notes de session sont stockées séparément dans les données avancées.

| Option | Fonction | État |
|---:|---|---|
| 129 | Comparateur normal/shiny | ✅ Curseur |
| 130 | Galerie immersive | ✅ Plein écran et navigation |
| 131 | Atlas interactif des régions | ◐ Schéma non géographique |
| 132 | Thèmes par jeu | ✅ Couleurs personnalisables |
| 133 | Tableau de bord libre | ◐ Ordre et largeur réglables, pas de glisser-déposer libre |
| 134 | Cadres collector | ✅ 5 finitions par capture |
| 135 | Recherche universelle | ✅ Pokédex, captures, chasses, notes et boîtes |
| 136 | Filtres enregistrables | ✅ Texte, méthode et jeu |
| 137 | Saisie à une main | ✅ Champs essentiels |
| 138 | Tutoriel interactif | ✅ Six étapes |
| 140 | Favoris épinglés | ✅ Galerie et accueil |
| 142 | Quatre compteurs | ✅ Multi-chasse |
| 144 | Écran toujours actif | ◐ API Screen Wake Lock compatible uniquement |
| 145 | Journal de session | ✅ Notes, pauses, changements de méthode |
| 146 | Statistiques par génération | ✅ Barres de progression |
| 147 | Courbe probabiliste | ✅ Taux 1/N à renseigner |
| 148 | Périodes sans shiny | ✅ Intervalles entre captures datées |
| 149 | Heures de capture | ✅ Uniquement les heures renseignées |
| 150 | Records saisonniers | ✅ Trimestres et années |
| 151 | Import sécurisé | ✅ Aperçu CSV/JSON, détection des doublons, 25 lignes max par validation |
| 152 | Conflits par champ | ◐ Comparaison locale/serveur ; risque de changement concurrent restant |
| 153 | Sauvegarde Google Drive quotidienne | ◐ Fonctions serveur disponibles, activation manuelle requise |
| 154 | Diagnostics de synchronisation | ✅ File, tentatives, statut et export |
| 155 | Posters collector | ✅ Impression PDF depuis le navigateur |
| 158 | Rappels de chasse | ◐ Fonctionnent pendant que l'application reste ouverte, sans Web Push serveur |

### Installation Apps Script pour les sauvegardes Drive

Les sauvegardes Drive sont facultatives. La synchronisation fonctionne sans ce module.

1. Pour les activer, ajouter le fichier [ShinyDexSauvegardes.gs](./ShinyDexSauvegardes.gs) au projet contenant `ShinyDexAPI.gs`.
2. Pour lancer les sauvegardes, exécuter volontairement installerSauvegardesShinyDex() depuis l'éditeur Apps Script et accepter les autorisations Google Drive.
3. Le script crée un dossier de copies privées du classeur et un déclencheur quotidien (vers 4 h, heure de Paris). Il conserve les 30 copies automatiques les plus récentes dans ce dossier.
4. Pour arrêter les sauvegardes sans supprimer les fichiers existants, exécuter `desactiverSauvegardesShinyDex()`.

La publication sur GitHub ne crée aucun déclencheur Drive. Conserve les données locales tant que des envois restent en attente.

L'option 158 n'inclut pas de notification Web Push en arrière-plan : sur iPhone, elle exige l'installation de la PWA sur l'écran d'accueil, un serveur Push et l'autorisation de l'utilisateur. L'option 144 dépend également des capacités et du comportement du navigateur.

Contrôles de syntaxe et rendu des 16 nouveaux écrans effectués à partir des données préchargées. La compatibilité visuelle sur iPhone réel et les nouveaux envois Apps Script restent à tester après redéploiement.

## Version v13 — Succès & records : 298 badges

La page **Succès & records** est devenue une salle des trophées à part entière. Elle est également accessible depuis **Plus → Mes défis**, et trois médailles prestigieuses sont affichées sur l'accueil.

Les **298 badges** se répartissent en huit familles :

| Famille | Badges |
|---|---:|
| Collection : espèces, exemplaires et doublons | 34 |
| Générations : Kanto à Paldea, de la première capture aux 100 % | 54 |
| Méthodes : Masuda, SOS, Hordes, Safari, resets, Dynamax, etc. | 56 |
| Jeux représentés et collection dans un même jeu | 14 |
| Endurance : rencontres cumulées, longues chasses et saisie documentée | 34 |
| Chronologie : années, mois et jours de capture renseignés | 26 |
| Formes : variantes distinctes et captures non standard | 10 |
| Personnalisation : HOME, photos, rubans, favoris, surnoms et autres | 70 |
| **Total** | **298** |

**Sur la copie préchargée du 16 novembre 2026 : 143 badges sur 298 déjà débloqués.**

Fonctions de la nouvelle interface :

- 5 degrés de médaille **Bronze / Argent / Or / Platine / Diamant**, avec des effets métalliques différents et des points de prestige virtuels.
- Tableau de progression global et **niveau de collectionneur**, calculés à partir des succès obtenus.
- Cartes des 8 familles, recherche par texte, filtres *débloqués, verrouillés, presque obtenus*, raretés et ordre d'affichage.
- Progression exacte sur chaque badge (par exemple, espèces documentées / palier).
- Fiche de badge ouverte au toucher, avec possibilité de **le mettre à la une** après son obtention.
- **Export SVG** individuel de chaque médaille débloquée, sans serveur ni inscription à une plateforme.
- **10 records** dérivés des vraies données : longue et courte chasse documentée, jeu, méthode, année, mois, génération, espèce en plus grand nombre, formes et progression.
- Prévisualisation de 3 médailles débloquées sur l'accueil et disposition adaptée à l'iPhone.

Les badges ne sont **pas** des récompenses officielles Pokémon et ne donnent pas d'avantage dans les jeux. Ils sont recalculés à chaque ouverture de l'écran ; si une capture est modifiée ou supprimée, les succès concernés peuvent changer. Les informations absentes (dates, compteur de rencontres, formes, détails, etc.) ne sont jamais devinées. Aucune date historique de déblocage n'est inventée.

Le choix de la **médaille à la une** se mémorise dans les données complémentaires ShinyDex, et suit le fonctionnement habituel de la file de synchronisation Google Sheets quand celle-ci est configurée. Les badges restent calculables hors ligne à partir des captures enregistrées localement.

## Dépannage

- Si **Mode local** apparaît, vérifie le réseau puis associe le navigateur. Une autorisation expirée ou révoquée doit être renouvelée depuis le classeur.
- **File d'attente non vide** : ne supprime pas les données du navigateur. Vérifie `12 App · Opérations` et le journal d'exécution Apps Script.
- **Échec 403 / 404 / demande Google** : vérifie les autorisations et la version publiée dans « Gérer les déploiements ».
- En cas de réponse Google invalide, vérifie la version du déploiement. La version 26 attend un objet JSON dans le corps du POST en `text/plain`.
- **Images invisibles** : vérifie la connexion aux sprites PokéAPI et essaie le style pixel.
- **Plus de 1500 captures** : étends les plages de formules et de validations du journal avant de dépasser les bornes du classeur.
- **Déploiement non visible** : vérifie que GitHub Pages sert bien la branche `main` du dépôt `test`.

Ce projet n'est ni affilié ni approuvé par The Pokémon Company ou Nintendo. Le catalogue est indicatif et doit être actualisé pour les jeux et espèces futures.
