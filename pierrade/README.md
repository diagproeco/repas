# Pierrade : qui amène quoi

Page pour une soirée entre copains : chacun touche son prénom, puis ce qu'il amène. Une chose prise ne peut plus être prise par un autre.

Adresse : https://diagproeco.github.io/repas/pierrade/

- `index.html` : toute la page. Les prénoms sont dans `GENS`, les choses à amener dans `MENU`, les idées en plus (pas obligatoires) dans `IDEES`, au début du script.
- Après chaque modification, changer `VERSION` : les pages déjà ouvertes sur les téléphones se rechargent toutes seules dans les 2 minutes. Sans ça, un téléphone peut garder l'ancienne page 10 minutes.
- Les choix sont gardés par un petit script Google, projet « Qui amène quoi - mémoire des soirées » (compte diagproeco). `Code.gs` en est la copie. Ce script ne touche ni aux mails, ni au Drive, ni à l'agenda : il garde seulement qui a pris quoi. Son adresse est dans `RELAIS`.
- Une soirée = une liste (`LISTE`, ici `pierrade-2026`). Pour une autre soirée : copier ce dossier, changer `LISTE`, `GENS` et `MENU`. Le même script sert pour toutes.
- Ne jamais changer l'identifiant d'une chose déjà en ligne : les choix déjà faits y sont rattachés.
- `…/pierrade/#essai` ouvre une liste d'essai, à part de la vraie.
- Polices : Caprasimo et Figtree (licence libre OFL).
