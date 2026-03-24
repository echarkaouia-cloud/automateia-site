# /new-agent — Créer un nouvel agent n8n

Demande-moi :
1. Nom de l'agent
2. Déclencheur (webhook / schedule / email / formulaire)
3. Action attendue
4. Outils connectés (Gmail / Sheets / WhatsApp / Notion / Claude API)

Ensuite génère sans demander :
- Description du workflow en français (5 lignes)
- JSON n8n skeleton avec les bons nodes
- Prompt Claude API optimisé pour ce cas
- Sauvegarde dans /agents/[nom-agent].json
- Met à jour /docs/agents-catalogue.md avec une ligne de description
