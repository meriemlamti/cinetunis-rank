# Crée les 15 issues du Kanban « Suivi du projet - CinéTunis Rank » avec GitHub CLI (gh).
#
# Prérequis :
#   1. gh installé et connecté :  gh auth login   puis   gh auth refresh -s project
#   2. Le projet GitHub créé à la main (voir docs/kanban/README.md) : noter son numéro (dans l'URL .../projects/1)
#
# Lancement depuis la racine du dépôt (cmd) :
#   powershell -ExecutionPolicy Bypass -File docs\kanban\creer-issues.ps1 -Projet 1
#
# Pour chaque issue : création (assignée à moi, avec une étiquette de phase), ajout au projet,
# puis fermeture avec un lien vers la Pull Request (ou le commit) qui l'a réalisée.
# L'issue 15 (livrables) reste ouverte : elle est en cours.

param(
  [Parameter(Mandatory = $true)][int]$Projet
)

$ErrorActionPreference = 'Stop'
$depot = 'meriemlamti/cinetunis-rank'
$proprietaire = 'meriemlamti'

# ---------- Étiquettes (une par phase) ----------
$etiquettes = @{
  'analyse'   = @('C5DEF5', 'Cahier des charges et maquettes')
  'api'       = @('1D76DB', 'Backend Node.js / Express / Prisma')
  'frontend'  = @('E8B04B', 'Application Angular')
  'qualite'   = @('0E8A16', 'Tests et Docker')
  'livraison' = @('C8102E', 'Rapport, README, soutenance')
}
foreach ($nom in $etiquettes.Keys) {
  gh label create $nom --repo $depot --color $etiquettes[$nom][0] --description $etiquettes[$nom][1] --force | Out-Null
}
Write-Host 'Étiquettes prêtes.'

# ---------- Les 15 issues ----------
# Fait : texte du commentaire de fermeture (PR ou commit). $null = issue laissée ouverte.
$issues = @(
  @{ Titre = 'Rédiger le cahier des charges'; Etiquette = 'analyse'; Branche = 'main (structure initiale)'
     Description = "Contexte, acteurs, besoins fonctionnels BF-01 à BF-20, modèle de données, liste des endpoints de l'API, architecture et planning."
     Fait = 'Réalisé dans le commit 055c669 (docs/cahier-des-charges.md).' },
  @{ Titre = 'Réaliser les maquettes'; Etiquette = 'analyse'; Branche = 'feature/maquettes, feature/maquette-fiche, feature/maquette-classement, feature/maquette-admin'
     Description = "Maquettes HTML/CSS de l'accueil, de la fiche d'une œuvre, du classement et du formulaire admin (charte graphique sombre, affiches TMDB)."
     Fait = 'Réalisé dans les PR #1, #2, #3 et #4 (docs/maquettes).' },
  @{ Titre = 'Concevoir le modèle de données et le schéma Prisma'; Etiquette = 'api'; Branche = 'feature/modele-donnees'
     Description = "Entités Oeuvre, Personne, Avis, Utilisateur et tables de liaison OeuvreActeur et Watchlist. Données de départ (seed) : 22 œuvres, 29 personnes, 117 avis."
     Fait = 'Réalisé dans la PR #5.' },
  @{ Titre = 'CRUD Oeuvres et classement'; Etiquette = 'api'; Branche = 'feature/api-oeuvres'
     Description = "Liste filtrée et paginée, fiche, création, modification, suppression et classement par note moyenne (au moins 3 avis). BF-01 à BF-07, BF-14, BF-15."
     Fait = 'Réalisé dans le commit 5f25ffe, intégré à main avec la PR #7.' },
  @{ Titre = 'CRUD Personnes'; Etiquette = 'api'; Branche = 'feature/api-personnes'
     Description = "Réalisateurs et acteurs : liste, fiche avec filmographie, création, modification, suppression (refusée si la personne a réalisé des œuvres). BF-12, BF-13, BF-16."
     Fait = 'Réalisé dans la PR #7.' },
  @{ Titre = 'Avis et watchlist (API)'; Etiquette = 'api'; Branche = 'feature/api-avis'
     Description = "Publier, modifier, supprimer un avis (un seul par œuvre et par utilisateur), modération par l'admin, watchlist personnelle. BF-08 à BF-11, BF-19."
     Fait = 'Réalisé dans le commit d684fcf.' },
  @{ Titre = 'Authentification JWT et rôles'; Etiquette = 'api'; Branche = 'feature/api-auth'
     Description = "Inscription, connexion (JWT), profil ; mots de passe hachés avec bcrypt ; routes d'écriture réservées au rôle ADMIN (401 / 403). BF-17, BF-18."
     Fait = 'Réalisé dans la PR #8.' },
  @{ Titre = 'Documenter tous les endpoints dans Swagger'; Etiquette = 'api'; Branche = 'feature/swagger'
     Description = "23 routes documentées (paramètres, corps, codes de réponse, bearerAuth) sur /api-docs, capture d'écran dans le README."
     Fait = 'Réalisé dans la PR #10.' },
  @{ Titre = 'Pages catalogue, détail et classement'; Etiquette = 'frontend'; Branche = 'feature/catalogue'
     Description = "Accueil façon plateforme de streaming, catalogue filtrable, fiches œuvre et personne, classement. Composants avec @Input/@Output, pipes duree et etoiles, routes avec paramètres."
     Fait = 'Réalisé dans la PR #11.' },
  @{ Titre = 'Formulaires admin avec validateurs'; Etiquette = 'frontend'; Branche = 'feature/admin-oeuvres'
     Description = "Espace admin : CRUD complet des œuvres avec formulaire réactif, validateurs personnalisés (anneeValideValidator, dureeOuEpisodesValidator, urlValidator, acteursUniquesValidator) et FormArray pour la distribution."
     Fait = 'Réalisé dans la PR #14.' },
  @{ Titre = 'Avis, watchlist et profil (interface)'; Etiquette = 'frontend'; Branche = 'feature/avis'
     Description = "Étoiles cliquables (ControlValueAccessor), formulaire d'avis, modération, bouton « Ma liste » et page /ma-liste avec un WatchlistService basé sur les Signals."
     Fait = 'Réalisé dans la PR #13.' },
  @{ Titre = 'Guards et interceptors'; Etiquette = 'frontend'; Branche = 'feature/guards-interceptors'
     Description = "Connexion, inscription et profil ; authGuard, adminGuard, invitesGuard ; authInterceptor (token JWT) et erreurInterceptor (session expirée)."
     Fait = 'Réalisé dans le commit f799404.' },
  @{ Titre = 'Tests unitaires'; Etiquette = 'qualite'; Branche = 'feature/tests'
     Description = "48 tests Vitest : services (OeuvreService, AuthService), composants (NotationEtoiles, CarteOeuvre), pipes, validateurs, guards et intercepteur."
     Fait = 'Réalisé dans la PR #15.' },
  @{ Titre = 'Conteneurisation Docker'; Etiquette = 'qualite'; Branche = 'feature/docker'
     Description = "Dockerfile de l'API, Dockerfile multi-stage du frontend (Node puis Nginx), .dockerignore, docker-compose.yml complet ; testé avec une base vide."
     Fait = 'Réalisé dans la PR #16.' },
  @{ Titre = 'README, rapport PDF et support de soutenance'; Etiquette = 'livraison'; Branche = 'feature/livrables'
     Description = "Compléter le README (sources), rédiger le rapport et préparer les diapositives de la soutenance."
     Fait = $null }
)

$i = 0
foreach ($issue in $issues) {
  $i++
  $corps = @"
## Description
$($issue.Description)

**Branche :** ``$($issue.Branche)``
**Responsable :** moi

Voir le [cahier des charges](https://github.com/$depot/blob/main/docs/cahier-des-charges.md).
"@
  $url = gh issue create --repo $depot --title $issue.Titre --body $corps --label $issue.Etiquette --assignee '@me'
  gh project item-add $Projet --owner $proprietaire --url $url | Out-Null
  if ($issue.Fait) {
    gh issue close $url --repo $depot --reason completed --comment $issue.Fait | Out-Null
    Write-Host "[$i/15] $($issue.Titre) : créée et fermée ($url)"
  } else {
    Write-Host "[$i/15] $($issue.Titre) : créée, laissée ouverte ($url)"
  }
}

Write-Host ''
Write-Host "Terminé. Ouvrir le projet : https://github.com/users/$proprietaire/projects/$Projet"
