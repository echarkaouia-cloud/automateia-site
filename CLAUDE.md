# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# AutomateIA Romandie

Agence IA pour PME industrielles Vaud + Genève.
Stack : Lovable (sites) · n8n (workflows) · Claude API (cerveau IA) · Infomaniak (hébergement CH)

## Projet
- Site vitrine : /site (React, exporté Lovable)
- Agents n8n : /agents (JSON importables)
- Prompts : /prompts (réutilisables)
- Docs : /docs (contexte métier)

## Commandes
- `npm run dev` : preview site local (port 5173)
- `npm run build` : build production
- `npm run deploy` : push vers Infomaniak

## Code style
- React + TypeScript strict
- Tailwind CSS uniquement, pas de CSS custom
- Couleurs : fond #080c10, accent #00e5a0
- Imports nommés, pas de default exports

## Règles IMPORTANTES
- Ne JAMAIS commit de clés API (.env.example uniquement)
- Chaque agent n8n buildé → sauvegardé dans /agents/
- Chaque prompt validé → sauvegardé dans /prompts/
- Prix toujours en CHF, jamais en euros
- Langue : français suisse, ton direct et professionnel
- Argument LPD : données hébergées en Suisse (Infomaniak)
- Voir @docs/offres-prix.md pour tous les tarifs CHF

## Contexte marché
- Cible : dirigeants PME industrielles romandes (5-50 personnes)
- Concurrence : quasi inexistante localement
- Différenciateur #1 : données en Suisse (LPD)
- Différenciateur #2 : résultat garanti ou remboursé
- Différenciateur #3 : livraison 7 jours

## Système d'apprentissage
Je lis .claude/LEARNINGS.md à chaque session — c'est ma mémoire persistante.
- Erreur corrigée → /reflect → j'apprends et j'écris la règle
- Fin de session → /diary → je capture les insights
- Chaque dimanche → /weekly-review → je consolide

### Règles apprises
<!-- Mis à jour automatiquement via /reflect — ne pas éditer manuellement -->
