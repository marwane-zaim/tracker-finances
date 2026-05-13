import { supabase } from '../supabase'

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const signIn  = (email, pw) => supabase.auth.signInWithPassword({ email, password: pw })
export const signUp  = (email, pw) => supabase.auth.signUp({ email, password: pw })
export const signOut = ()          => supabase.auth.signOut()
export const getSession = ()       => supabase.auth.getSession()

// ── TRANSACTIONS ──────────────────────────────────────────────────────────────
export async function fetchTransactions(annee) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .gte('date', `${annee}-01-01`)
    .lte('date', `${annee}-12-31`)
    .order('date', { ascending: false })
  if (error) throw error
  return data
}

export async function insertTransaction(tx) {
  const { data, error } = await supabase
    .from('transactions')
    .insert([tx])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateTransaction(id, tx) {
  const { data, error } = await supabase
    .from('transactions')
    .update(tx)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteTransaction(id) {
  const { error } = await supabase.from('transactions').delete().eq('id', id)
  if (error) throw error
}

// ── REVENUS ───────────────────────────────────────────────────────────────────
export async function fetchRevenus(annee) {
  const { data, error } = await supabase
    .from('revenus')
    .select('*')
    .eq('annee', annee)
  if (error) throw error
  return data
}

export async function upsertRevenu(annee, mois, type_revenu, montant) {
  const { data, error } = await supabase
    .from('revenus')
    .upsert({ annee, mois, type_revenu, montant }, { onConflict: 'user_id,annee,mois,type_revenu' })
    .select()
    .single()
  if (error) throw error
  return data
}

// ── BUDGET ────────────────────────────────────────────────────────────────────
export async function fetchBudget(annee) {
  const { data, error } = await supabase
    .from('budget')
    .select('*')
    .eq('annee', annee)
  if (error) throw error
  return data
}

export async function upsertBudget(annee, mois, categorie, montant) {
  const { data, error } = await supabase
    .from('budget')
    .upsert({ annee, mois, categorie, montant }, { onConflict: 'user_id,annee,mois,categorie' })
    .select()
    .single()
  if (error) throw error
  return data
}
