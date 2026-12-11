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
- Validation rapide par le professeur directement sur l'iPad du groupe, sans code (choix pédagogique assumé).
- Ajout de figures par le professeur avec illustration et consignes de sécurité.
- Séquence avec figures validées, liaisons, permutation, suppression, maintien de 3 s et intentions artistiques.
- Praticable interactif tactile et impression PDF via le navigateur.
- Sauvegarde de fin de séance dans un fichier JSON (groupe, prénoms, photos aux visages masqués, enchaînement), puis reprise à la séance suivante en réimportant ce fichier (« Reprendre ma séance »).
- Rappels sur l'accueil : installer l'app sur l'écran d'accueil et enregistrer la séance quand le travail a changé.
- Service worker pour l'utilisation hors ligne après chargement.

## Attention — figures

Les illustrations proviennent des planches de l'enseignant. Les niveaux A–D sont des repères de progression pour les élèves. Chaque réalisation reste soumise à la validation du professeur et aux consignes de sécurité de l'établissement.

## Confidentialité et limites

- Le dépôt ne contient aucune photographie d'élève. Les données saisies restent sur l'appareil utilisé.
- La détection automatique n'est pas prise en charge par tous les navigateurs, notamment certains Safari iPadOS : un masquage manuel est toujours proposé.
- **Le masquage des visages ne garantit pas une anonymisation complète** (tenues, tatouages, contexte, etc.). Les photographies ne doivent pas être mises sur GitHub.
- Le code professeur stocké localement est seulement un verrou ergonomique; un élève ayant accès au stockage du navigateur peut techniquement le contourner. Un contrôle serveur sera nécessaire pour une validation sécurisée et multiappareil.
- Le fichier de sauvegarde **contient les prénoms et les photos** : il doit rester dans un dossier privé de l'iPad. L'effacement des données du navigateur efface le travail local, d'où l'intérêt de sauvegarder à chaque fin de séance.
- Sur iPad, la détection automatique des visages télécharge l'outil MediaPipe (jsDelivr, Google) lorsqu'Internet est disponible. Les photos ne sont pas envoyées : elles restent sur l'iPad. Hors ligne, le masquage se fait au doigt.
- Tester la compatibilité Safari/iPadOS avant l'usage en classe. Respecter les consignes de sécurité de l'établissement et les autorisations relatives à la photographie des élèves.

## Installation

Site statique publié avec GitHub Pages : https://eps-barletta.github.io/AcroStudio-EPS/. Sur iPad : ouvrir le site dans Safari, puis « Partager → Sur l'écran d'accueil ». Toujours lancer l'app depuis l'écran d'accueil : ouverte dans un onglet Safari, ses données peuvent être effacées après quelques jours sans utilisation.

## Suite prévue

1. Reprise des illustrations des documents Numbers autorisées et vérification pédagogique de chaque figure.
2. Schémas techniques avec rôles, contacts, aides et pareurs.
3. Amélioration du mode scénique : trajectoires de chacun, figures simultanées, musique et durées.
4. Validation des modèles d'évaluation et audit sécurité/RGPD.


## Bibliothèque de figures réelles (v1.4)

Les 26 illustrations (14 duos et 12 trios) provenant des planches de l'enseignant sont intégrées automatiquement dans `figures-reelles.js`. Aucun import sur l'iPad n'est nécessaire. Les images des pyramides se chargent directement dans la bibliothèque. Les réalisations restent soumises à une validation du professeur et à une vérification des consignes de sécurité.
