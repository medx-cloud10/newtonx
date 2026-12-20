# NewtonX AI — مختبر الفيزياء (المستوى المائل + القذيفة)

Laboratoire de physique interactif (plan incliné), 100 % statique : HTML + CSS + JavaScript, sans framework, sans Node, sans base de données ni clé API.

## Fichiers
- `index.html` : structure de la page (arabe, RTL)
- `style.css` : apparence, thèmes sombre et clair, animations
- `app.js` : moteur de physique, dessin des vecteurs, graphes, assistant à règles, rapport

## Expériences
- Plan incliné : équilibre statique, frottement, montée/descente, surface rugueuse ou lisse.
- Projectile (القذيفة) : x = v₀·cosα·t, y = h₀ + v₀·sinα·t − ½g·t², vx constante, vy = v₀·sinα − g·t, v = √(vx² + vy²), H, T, R, énergies Ek, Ep, E, sans résistance de l'air.

## Lancer en local
Ouvrir `index.html` dans un navigateur (double-clic). Aucune installation.

## Héberger
Envoyer les 3 fichiers à la racine de n'importe quel hébergeur statique (GitHub Pages, Netlify, Cloudflare Pages, Vercel, ou un serveur web classique). Aucun réglage particulier.

## Notes
- La police Cairo est chargée depuis Google Fonts ; hors connexion, une police système arabe est utilisée.
- Le bouton « طباعة التقرير » enregistre un fichier HTML imprimable (`rapport-plan-incline.html`) à ouvrir puis imprimer depuis le navigateur.
- Convention : s est la distance depuis le bas du plan (0 à 5 m), v > 0 vers le haut ; la vitesse affichée est |v|.
- Physique : équilibre statique f = mg·sinθ si mg·sinθ ≤ μs·R ; glissement a = g(sinθ − μk·cosθ) ; montée a = −g(sinθ + μk·cosθ) ; pas de temps fixe 1/240 s.

---
© MISSAOUI MOHAMED
