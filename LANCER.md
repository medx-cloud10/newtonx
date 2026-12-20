# Comment utiliser ce dossier avec Claude Code

1. Ouvre un terminal dans ce dossier :  cd newtonx-claude-project
2. Sauvegarde de départ (une seule fois) :
     git init
     git add .
     git commit -m "version de départ"
3. Vérifie que la physique est correcte avant de commencer :
     node tests/physics.test.js        (doit afficher : 19 réussis, 0 échoués)
4. Lance Claude Code :
     claude
5. Écris dans Claude Code :
     Lis prompt.md et exécute-le étape par étape. Commence par l'audit et le plan.
6. Après chaque phase, regarde le site :
     python -m http.server 8000        puis ouvre http://localhost:8000
   et si tu es content :
     git add . && git commit -m "phase terminée"
7. Si quelque chose casse : git checkout .   (revient à la dernière sauvegarde)

Conseil : si Claude Code est submergé, demande une seule phase à la fois,
par exemple « fais uniquement la phase 1 : design et mise en page ».
