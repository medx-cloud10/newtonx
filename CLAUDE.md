# NewtonX AI — règles du projet (lues automatiquement par Claude Code)

## Ce que c'est
Laboratoire de physique interactif en arabe (RTL) : plan incliné et projectile. HTML/CSS/JS pur, sans framework, sans base de données, sans clé API. Doit fonctionner en ouvrant `index.html`.

## Règles absolues
- La physique est GELÉE : ne change aucune équation, constante, valeur par défaut, unité, signe ou pas de temps (1/240 s). On améliore seulement l'interface et les animations.
- Après chaque modification : `node tests/physics.test.js` doit afficher 19 réussis, 0 échoués. Ne jamais affaiblir ni supprimer un test.
- Pas de fausses données, pas de faux boutons, l'assistant reste à règles (jamais « je suis un LLM »).
- Projectile : pas de vecteur poids P. Plan incliné et projectile : flèches cachées avant le premier lancement.
- Pied de page : « © <année> MISSAOUI MOHAMED ».
- RTL : texte arabe en RTL, formules/graphes/vecteurs en LTR. Respecter prefers-reduced-motion et prefers-color-scheme.

## Fichiers
index.html, style.css, app.js, README.md (+ tests/physics.test.js, prompt.md)

## Commandes
- Tests : `node tests/physics.test.js` (ou `npm test`)
- Serveur local : `python -m http.server 8000` puis http://localhost:8000
