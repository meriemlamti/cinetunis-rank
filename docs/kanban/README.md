# Kanban « Suivi du projet - CinéTunis Rank »

Le suivi du projet se fait dans un projet GitHub (onglet **Projects** du profil), en vue tableau, avec 5 colonnes :

| Colonne | Signification |
| --- | --- |
| 📌 Backlog | Idée notée, pas encore planifiée |
| 📝 À faire | Planifiée pour la semaine |
| 🔄 En cours | Branche `feature/...` ouverte |
| 👀 En revue | Pull Request ouverte |
| ✅ Terminé | Pull Request fusionnée, issue fermée |

La liste des 15 issues (une par fonctionnalité, avec sa branche) est dans [issues-kanban.md](../issues-kanban.md).

## Créer les issues automatiquement

Le script [creer-issues.ps1](creer-issues.ps1) crée les 15 issues avec GitHub CLI, les ajoute au projet,
puis ferme celles qui sont terminées avec un lien vers leur Pull Request :

```bash
gh auth login
gh auth refresh -s project
powershell -ExecutionPolicy Bypass -File docs\kanban\creer-issues.ps1 -Projet <numéro du projet>
```
