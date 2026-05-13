import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabase'
import { fetchTransactions, fetchRevenus, fetchBudget } from '../lib/db'
import { ANNEE, MOIS, CATEGORIES, REVENUS_TYPES, BUDGET_DEFAULT } from '../constants'

const Ctx = createContext(null)

export function FinanceProvider({ children }) {
  const [user,         setUser]         = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [annee,        setAnnee]        = useState(ANNEE)
  const [transactions, setTransactions] = useState([])
  const [revenus,      setRevenus]      = useState([])
  const [budget,       setBudget]       = useState([])
  const [dataLoading,  setDataLoading]  = useState(false)

  // Auth listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user ?? null)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const loadData = useCallback(async () => {
    if (!user) return
    setDataLoading(true)
    try {
      const [tx, rev, bgt] = await Promise.all([
        fetchTransactions(annee),
        fetchRevenus(annee),
        fetchBudget(annee),
      ])
      setTransactions(tx)
      setRevenus(rev)
      setBudget(bgt)
    } catch (e) { console.error(e) }
    finally { setDataLoading(false) }
  }, [user, annee])

  useEffect(() => { loadData() }, [loadData])

  // ── Computed ───────────────────────────────────────────────────────────────

  // Revenus : grille [typeRevenu][mois] => montant
  const revGrid = () => {
    const grid = {}
    REVENUS_TYPES.forEach(t => {
      grid[t] = {}
      MOIS.forEach((_, i) => { grid[t][i + 1] = 0 })
    })
    revenus.forEach(r => {
      if (grid[r.type_revenu]) grid[r.type_revenu][r.mois] = r.montant
    })
    return grid
  }

  // Budget : grille [categorie][mois] => montant
  const budgetGrid = () => {
    const grid = {}
    Object.keys(CATEGORIES).forEach(cat => {
      grid[cat] = {}
      MOIS.forEach((_, i) => { grid[cat][i + 1] = BUDGET_DEFAULT[cat] ?? 0 })
    })
    budget.forEach(b => {
      if (grid[b.categorie]) grid[b.categorie][b.mois] = b.montant
    })
    return grid
  }

  // Dépenses par catégorie/mois
  const depensesGrid = () => {
    const grid = {}
    Object.keys(CATEGORIES).forEach(cat => {
      grid[cat] = {}
      MOIS.forEach((_, i) => { grid[cat][i + 1] = 0 })
    })
    transactions.filter(t => t.type === 'Dépense').forEach(t => {
      const mois = new Date(t.date).getMonth() + 1
      if (grid[t.categorie]) grid[t.categorie][mois] = (grid[t.categorie][mois] ?? 0) + Number(t.montant)
    })
    return grid
  }

  // Revenus totaux par mois
  const revTotalByMois = () => {
    const arr = MOIS.map((_, i) => {
      return revenus.filter(r => r.mois === i + 1).reduce((s, r) => s + Number(r.montant), 0)
    })
    return arr
  }

  // Dépenses totales par mois
  const depTotalByMois = () => {
    return MOIS.map((_, i) => {
      const mois = i + 1
      return transactions
        .filter(t => t.type === 'Dépense' && new Date(t.date).getMonth() + 1 === mois)
        .reduce((s, t) => s + Number(t.montant), 0)
    })
  }

  // Budget total par mois
  const budgetTotalByMois = () => {
    const bg = budgetGrid()
    return MOIS.map((_, i) => {
      return Object.values(bg).reduce((s, v) => s + (v[i + 1] ?? 0), 0)
    })
  }

  // KPI YTD
  const kpi = () => {
    const revTotal  = revenus.reduce((s, r) => s + Number(r.montant), 0)
    const depTotal  = transactions.filter(t => t.type === 'Dépense').reduce((s, t) => s + Number(t.montant), 0)
    const epargne   = revTotal - depTotal
    const tauxEp    = revTotal > 0 ? epargne / revTotal : 0
    return { revTotal, depTotal, epargne, tauxEp }
  }

  return (
    <Ctx.Provider value={{
      user, loading, annee, setAnnee, dataLoading, loadData,
      transactions, setTransactions,
      revenus, setRevenus,
      budget, setBudget,
      revGrid, budgetGrid, depensesGrid,
      revTotalByMois, depTotalByMois, budgetTotalByMois,
      kpi,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useFinance = () => {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider')
  return ctx
}
