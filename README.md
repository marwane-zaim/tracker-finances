# 💰 Tracker Finances

App web de gestion financière personnelle — React + Supabase + Vercel.

---

## ⚡ Setup en 3 étapes (~30 min)

---

### ÉTAPE 1 — Supabase (base de données)

1. Va sur [supabase.com](https://supabase.com) et crée un compte gratuit
2. Crée un nouveau projet (note le mot de passe PostgreSQL quelque part)
3. Une fois le projet créé, va dans **SQL Editor** (dans le menu gauche)
4. Colle **tout le contenu** du fichier `supabase/schema.sql` et clique **Run**
   → Tu devrais voir "Success" pour chaque table
5. Va dans **Project Settings > API** et note :
   - **Project URL** (ressemble à `https://xxxxx.supabase.co`)
   - **anon / public key** (longue chaîne qui commence par `eyJ...`)

---

### ÉTAPE 2 — Cloner et configurer en local

```bash
git clone https://github.com/TON_COMPTE/tracker-finances.git
cd tracker-finances

# Installer les dépendances
npm install

# Créer le fichier de variables d'environnement
cp .env.example .env.local
```

Ouvre `.env.local` et remplis tes clés Supabase :
```
VITE_SUPABASE_URL=https://VOTRE_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=VOTRE_ANON_KEY
```

Test en local :
```bash
npm run dev
# → Ouvre http://localhost:5173
```

---

### ÉTAPE 3 — Déployer sur Vercel

1. Push le projet sur GitHub :
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. Va sur [vercel.com](https://vercel.com) et connecte ton compte GitHub
3. Clique **Add New Project** → importe le repo `tracker-finances`
4. Dans la section **Environment Variables**, ajoute :
   - `VITE_SUPABASE_URL` → ta Project URL
   - `VITE_SUPABASE_ANON_KEY` → ta anon key
5. Clique **Deploy** → Vercel build et déploie automatiquement

Tu as une URL publique type `https://tracker-finances-xxx.vercel.app` 🎉

> ⚠️ **Important** : `.env.local` est dans `.gitignore`, il ne sera jamais pushé sur GitHub. Les variables d'env sont configurées directement dans Vercel.

---

## 🗂 Structure du projet

```
src/
├── context/FinanceContext.jsx  # État global (user, données, computed)
├── lib/db.js                   # Toutes les fonctions Supabase
├── constants.js                # Catégories, types, formats
├── pages/
│   ├── Dashboard.jsx           # KPIs + graphiques
│   ├── Transactions.jsx        # Liste + formulaire d'ajout
│   ├── Revenus.jsx             # Grille mensuelle éditable
│   ├── Budget.jsx              # Budget par catégorie/mois
│   └── Synthese.jsx            # Tableau croisé + charts
├── components/
│   ├── Auth.jsx                # Login / Signup
│   └── Layout.jsx              # Sidebar + bottom nav
supabase/
└── schema.sql                  # Tables PostgreSQL + RLS
```

---

## 🔒 Sécurité

- **Row Level Security (RLS)** activé sur toutes les tables
- Chaque utilisateur ne voit et ne modifie que **ses propres données**
- Authentification via Supabase Auth (email + mot de passe)
- Aucune donnée partagée entre utilisateurs

---

## 🛠 Personnalisation rapide

| Ce que tu veux changer | Où |
|---|---|
| Catégories / sous-catégories | `src/constants.js` → `CATEGORIES` |
| Types de revenus | `src/constants.js` → `REVENUS_TYPES` |
| Comptes bancaires | `src/constants.js` → `COMPTES` |
| Budget par défaut | `src/constants.js` → `BUDGET_DEFAULT` |
| Couleurs par catégorie | `src/constants.js` → `CAT_COLORS` |

---

## 📱 Fonctionnalités

- ✅ Dashboard KPIs (revenus, dépenses, épargne, taux d'épargne) + 4 graphiques
- ✅ Transactions : saisie, filtres, modification, suppression
- ✅ Revenus : grille mensuelle par type, édition inline
- ✅ Budget : grille mensuelle par catégorie, affichage réel vs budget
- ✅ Synthèse : tableau croisé mensuel + bar chart catégories
- ✅ Responsive (sidebar desktop, bottom nav mobile)
- ✅ Changement d'année (historique conservé)
- ✅ Auth email/password
- ✅ Données sauvegardées en PostgreSQL (Supabase)
