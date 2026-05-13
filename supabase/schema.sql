-- =============================================================================
-- TRACKER FINANCES — Schema Supabase
-- Colle ce SQL dans Supabase > SQL Editor > Run
-- =============================================================================

-- Activer les extensions si pas déjà fait
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- TABLE : transactions
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id           uuid         DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date         date         NOT NULL,
  type         text         NOT NULL CHECK (type IN ('Dépense', 'Revenu', 'Transfert')),
  categorie    text,
  sous_categorie text,
  libelle      text         NOT NULL,
  compte       text,
  montant      numeric(12, 2) NOT NULL DEFAULT 0,
  created_at   timestamptz  DEFAULT now(),
  updated_at   timestamptz  DEFAULT now()
);

-- Index pour les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_tx_user_date ON public.transactions(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_tx_type       ON public.transactions(type);
CREATE INDEX IF NOT EXISTS idx_tx_categorie  ON public.transactions(categorie);

-- RLS (Row Level Security) — chaque user ne voit que ses données
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Chaque user gère ses transactions" ON public.transactions
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trigger pour updated_at automatique
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tx_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- TABLE : revenus (grille mensuelle)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.revenus (
  id           uuid         DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  annee        int          NOT NULL CHECK (annee BETWEEN 2020 AND 2100),
  mois         int          NOT NULL CHECK (mois BETWEEN 1 AND 12),
  type_revenu  text         NOT NULL,
  montant      numeric(12, 2) NOT NULL DEFAULT 0,
  created_at   timestamptz  DEFAULT now(),
  UNIQUE (user_id, annee, mois, type_revenu)
);

ALTER TABLE public.revenus ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Chaque user gère ses revenus" ON public.revenus
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- TABLE : budget
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.budget (
  id           uuid         DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  annee        int          NOT NULL CHECK (annee BETWEEN 2020 AND 2100),
  mois         int          NOT NULL CHECK (mois BETWEEN 1 AND 12),
  categorie    text         NOT NULL,
  montant      numeric(12, 2) NOT NULL DEFAULT 0,
  created_at   timestamptz  DEFAULT now(),
  UNIQUE (user_id, annee, mois, categorie)
);

ALTER TABLE public.budget ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Chaque user gère son budget" ON public.budget
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- TRIGGER : injecter user_id automatiquement à l'insert
-- (optionnel mais pratique — évite de le passer depuis le front)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.set_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_tx_user_id   BEFORE INSERT ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.set_user_id();
CREATE TRIGGER trg_rev_user_id  BEFORE INSERT ON public.revenus      FOR EACH ROW EXECUTE FUNCTION public.set_user_id();
CREATE TRIGGER trg_bgt_user_id  BEFORE INSERT ON public.budget       FOR EACH ROW EXECUTE FUNCTION public.set_user_id();
