# Laboratoire Bouayad Assistant

Application web de l'assistant « Préparation des analyses » du Laboratoire Bouayad (Fès) :
jeûne, prélèvements, horaires, adresse et contact du laboratoire.

**Lien à envoyer aux patients :** https://bouayadkarimlap-byte.github.io/Projet-1/

Les patients l'ajoutent sur l'écran d'accueil de leur téléphone :
- Android : ouvrir le lien, puis toucher « Installer » (ou menu ⋮ puis « Ajouter à l'écran d'accueil ») ;
- iPhone : ouvrir le lien dans Safari, toucher Partager, puis « Sur l'écran d'accueil ».

Après la première ouverture, l'application fonctionne aussi sans connexion.

## Mettre à jour l'assistant

1. Remplacer `bouayad-chatbot.js` par la nouvelle version.
2. Dans `sw.js`, changer le numéro de la ligne `var CACHE = 'bouayad-assistant-1.2.0'` (par exemple `1.2.1`).
3. Enregistrer (commit) : la page est mise à jour en une à deux minutes, et les téléphones récupèrent la nouvelle version.
