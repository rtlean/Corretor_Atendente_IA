# Fluxo n8n — Corretor IA (Evolution API + Supabase + Redis + OpenAI)

Este repositório contém:
- o **workflow do n8n** (export em JSON),
- um **script de sanitização** (remove pinData/segredos antes de commitar),
- um **docker-compose** opcional para rodar n8n + Postgres localmente,
- exemplos de variáveis de ambiente.

> ⚠️ Importante: **NUNCA** commite `pinData`, `apikey`, URLs internas, IDs de credenciais, tokens ou qualquer payload com dados sensíveis.

## Estrutura
```
.
├─ workflows/
│  ├─ workflow.full.json              # (colar aqui) export completo do n8n (com pinData, se existir)
│  └─ workflow.sanitized.json         # versão sanitizada (segura para GitHub)
├─ scripts/
│  └─ sanitize-workflow.js            # sanitiza o export do n8n
├─ docker/
│  └─ docker-compose.yml              # n8n + postgres (opcional)
├─ .env.example
└─ README.md
```

## Como usar

### 1) Exportar do n8n
No n8n: **Workflow → Export → JSON** e salve como:
`workflows/workflow.full.json`

### 2) Sanitizar antes do commit
Requer Node.js 18+.

```bash
node scripts/sanitize-workflow.js workflows/workflow.full.json workflows/workflow.sanitized.json
```

Depois, **commite apenas** `workflow.sanitized.json`.

### 3) Importar no n8n
No n8n: **Import workflow → upload** `workflows/workflow.sanitized.json`.

> As **credenciais** (OpenAI, Redis, Supabase, Evolution, Postgres) você recria no seu n8n (Settings → Credentials).

## Variáveis de ambiente
Veja `.env.example`. Em produção, use Secret Manager / variáveis do seu provedor.

## Checklist de segurança (antes de publicar)
- [ ] `pinData` removido
- [ ] `apikey` removido
- [ ] URLs privadas/servidores internos removidos (ou trocados por placeholders)
- [ ] IDs de credenciais removidos (ou trocados por placeholders)
- [ ] nada de base64 de mídia nos arquivos

---
Gerado automaticamente.
