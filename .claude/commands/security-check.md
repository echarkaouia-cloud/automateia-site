# /security-check — Vérification sécurité

Avant tout commit ou deploy, vérifie :

1. SECRETS — Scan tous les fichiers pour :
   - Clés API (patterns : sk-, pk-, api_key, API_KEY, token, TOKEN)
   - Mots de passe en dur
   - URLs avec credentials
   - Clés Claude API, n8n webhooks, Waalaxy tokens
   Si trouvé → STOP immédiat + signale le fichier et la ligne

2. .ENV — Vérifie que :
   - .env n'est PAS dans git (doit être dans .gitignore)
   - .env.example existe avec les clés SANS valeurs
   - Aucune vraie valeur dans .env.example

3. GITIGNORE — Vérifie que ces entrées existent :
   .env
   .env.local
   *.key
   *.pem
   node_modules/

4. RAPPORT — Génère un rapport court :
   ✅ ou ❌ pour chaque point
   Si tout ✅ → autorise le commit
   Si un ❌ → bloque et explique comment corriger
