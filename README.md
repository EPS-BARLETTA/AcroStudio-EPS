# AcroStudio EPS — prototype V1

Application web installable (PWA) pensée pour un iPad par groupe, de 4 à 6 élèves, au collège.

## Fonctionnalités disponibles

- Interface tactile et vue de groupe.
- Démonstration de classement **duo / trio / quatuor / quintette** et niveaux **A, B, C, D**.
- Code couleur des rôles : porteur bleu, voltigeur orange, aide vert, pareur violet.
- Capture photographique, détection automatique des visages **si le navigateur prend en charge FaceDetector**, et masquage rectangulaire manuel.
- Les masques sont **opaques** et seule l'image traitée est enregistrée dans **IndexedDB local**.
- Confirmation de masquage et au moins un masque avant enregistrement.
- Répertoire des essais et validation obligatoire pour la composition.
- Zone professeur protégée par un code local (SHA-256), non assimilable à une authentification sécurisée.
- Ajout de figures par le professeur avec illustration et consignes de sécurité.
- Séquence avec figures validées, liaisons, permutation, suppression, maintien de 3 s et intentions artistiques.
- Praticable interactif tactile et impression PDF via le navigateur.
- Sauvegarde JSON des métadonnées (ni photos ni code enseignant).
- Service worker pour l'utilisation hors ligne après chargement.

## Attention — catalogue pilote

Les **20 configurations de démonstration sont des schémas de répartition**, **pas des figures d'acrosport certifiées**. Ne pas les utiliser comme consignes techniques. Il faut intégrer, dédoublonner et vérifier les illustrations des fichiers Numbers fournis par l'enseignant avant toute utilisation en classe. Les niveaux A–D de cette démo sont des étiquettes d'interface **sans prétention de cotation technique**.

## Confidentialité et limites

- Le dépôt ne contient aucune photographie d'élève. Les données saisies restent sur l'appareil utilisé.
- La détection automatique n'est pas prise en charge par tous les navigateurs, notamment certains Safari iPadOS : un masquage manuel est toujours proposé.
- **Le masquage des visages ne garantit pas une anonymisation complète** (tenues, tatouages, contexte, etc.). Les photographies ne doivent pas être mises sur GitHub.
- Le code professeur stocké localement est seulement un verrou ergonomique; un élève ayant accès au stockage du navigateur peut techniquement le contourner. Un contrôle serveur sera nécessaire pour une validation sécurisée et multiappareil.
- Export JSON **sans photographies**; l'effacement des données navigateur efface les photographies locales.
- Tester la compatibilité Safari/iPadOS avant l'usage en classe. Respecter les consignes de sécurité de l'établissement et les autorisations relatives à la photographie des élèves.

## Installation

Site statique : servir directement \`index.html\`. Sur Vercel : importer ce dépôt et choisir **Other / no framework**, sans commande de build. Sur iPad : ouvrir le site dans Safari, puis « Partager → Sur l'écran d'accueil ».

## Suite prévue

1. Reprise des illustrations des documents Numbers autorisées et vérification pédagogique de chaque figure.
2. Schémas techniques avec rôles, contacts, aides et pareurs.
3. Amélioration du mode scénique : trajectoires de chacun, figures simultanées, musique et durées.
4. Sauvegarde locale complète y compris photographies anonymisées.
5. Validation des modèles d'évaluation et audit sécurité/RGPD.


## Bibliothèque de figures réelles (v1.3)

Les pictogrammes de démonstration ont été retirés. Pour charger les 26 figures réelles extraites des planches fournies par le professeur (14 duos et 12 trios) :

1. Télécharger le fichier `AcroStudio_26_figures_reelles_a_importer.json` fourni dans la conversation ChatGPT.
2. Ouvrir l'application sur l'iPad, puis `Espace professeur` et saisir le code local.
3. Dans `Importer tes planches de figures`, choisir ce fichier JSON.
4. Revenir à `Bibliothèque` : les modèles sont visibles et utilisables pour les essais photo sous supervision.

Les figures sont stockées dans IndexedDB sur l'iPad, **pas** dans le dépôt GitHub public. Un nouvel iPad doit refaire l'import. Les identifiants A1 à D3 et le barème viennent des planches source ; une validation technique et sécuritaire est obligatoire avant toute réalisation, notamment pour les appuis élevés et figures inversées. L'image source est de résolution limitée : l'agrandissement ne crée pas de nouveaux détails.
