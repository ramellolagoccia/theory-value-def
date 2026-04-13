[README.md](https://github.com/user-attachments/files/26676969/README.md)
# Teoria del Valore — Guida al Deploy su Vercel

## Struttura del progetto

```
teoria-valore/
├── index.html          ← landing page (frontend)
├── api/
│   └── analyze.js      ← serverless function (proxy sicuro per Anthropic)
├── vercel.json         ← configurazione Vercel
└── README.md           ← questo file
```

---

## Deploy in 5 passi

### 1. Crea un account Vercel
Vai su [vercel.com](https://vercel.com) → Sign Up con GitHub, GitLab o email.

---

### 2. Carica il progetto su GitHub

Se non hai ancora Git:
- Crea un repository su [github.com](https://github.com/new)
- Chiama la repository es. `teoria-valore`
- Carica i file (drag & drop nella UI di GitHub va bene)
- Struttura richiesta: `index.html`, `vercel.json`, `api/analyze.js`

---

### 3. Importa su Vercel

- Vai su [vercel.com/new](https://vercel.com/new)
- Clicca **Import Git Repository**
- Seleziona la repo `teoria-valore`
- Lascia tutte le impostazioni predefinite (Vercel le rileva automaticamente)
- Clicca **Deploy** → aspetta ~30 secondi

Il sito sarà online ma l'analizzatore non funziona ancora — manca la chiave API.

---

### 4. Aggiungi la chiave API Anthropic (sicura)

Vai su:
```
vercel.com → Il tuo progetto → Settings → Environment Variables
```

Aggiungi questa variabile:

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` (la tua chiave da console.anthropic.com) |

Seleziona gli ambienti: **Production**, **Preview**, **Development**.

Clicca **Save**.

---

### 5. Re-deploy per applicare la variabile

```
Deployments → ⋯ → Redeploy
```

Oppure fai un piccolo commit su GitHub — Vercel si aggiorna automaticamente.

---

## Ottieni una chiave API Anthropic

1. Vai su [console.anthropic.com](https://console.anthropic.com)
2. Crea un account (o accedi)
3. Vai su **API Keys** → **Create Key**
4. Copia la chiave (la vedi solo una volta)

> Il costo è ~$0.003 per analisi (circa €0.003). Con 1000 analisi al mese: ~€3.

---

## Dominio personalizzato (opzionale)

In Vercel → Settings → Domains → aggiungi il tuo dominio.
Vercel configura HTTPS automaticamente.

---

## Risoluzione problemi

**L'analizzatore restituisce errore:**
- Verifica che la variabile `ANTHROPIC_API_KEY` sia impostata correttamente
- Controlla i log: Vercel → Functions → analyze → Logs

**Errore 405 o 404 su /api/analyze:**
- Assicurati che `vercel.json` sia nella root del progetto
- Assicurati che il file sia `api/analyze.js` (non `API/analyze.js`)

**Il sito non si aggiorna dopo modifiche:**
- Ogni push su GitHub triggera un nuovo deploy automatico
