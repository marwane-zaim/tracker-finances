import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, X, Check, Filter } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { insertTransaction, updateTransaction, deleteTransaction } from '../lib/db'
import { CATEGORIES, TYPES_TX, COMPTES, fmtDec, MOIS } from '../constants'

const EMPTY = { date: new Date().toISOString().slice(0,10), type: 'Dépense', categorie: '', sous_categorie: '', libelle: '', compte: 'Compte courant', montant: '' }

function TypeBadge({ type }) {
  const cls = { Dépense: 'badge-depense', Revenu: 'badge-revenu', Transfert: 'badge-transfert' }
  return <span className={cls[type] ?? 'badge-transfert'}>{type}</span>
}

function TxForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial })
  const [busy, setBusy] = useState(false)
  const [err, setErr]   = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const subcats = form.categorie ? CATEGORIES[form.categorie] ?? [] : []

  const submit = async (e) => {
    e.preventDefault()
    if (!form.montant || !form.libelle || !form.date) { setErr('Remplis les champs requis'); return }
    setBusy(true)
    try {
      const payload = { ...form, montant: parseFloat(String(form.montant).replace(',', '.')) }
      if (form.id) { await updateTransaction(form.id, payload) }
      else         { await insertTransaction(payload) }
      onSave()
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="bg-white w-full md:max-w-lg rounded-t-2xl md:rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-800">{form.id ? 'Modifier' : 'Nouvelle transaction'}</h2>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={18}/></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date *</label>
              <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
            </div>
            <div>
              <label className="label">Type *</label>
              <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
                {TYPES_TX.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Catégorie</label>
              <select className="input" value={form.categorie} onChange={e => { set('categorie', e.target.value); set('sous_categorie', '') }}>
                <option value="">—</option>
                {Object.keys(CATEGORIES).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Sous-catégorie</label>
              <select className="input" value={form.sous_categorie} onChange={e => set('sous_categorie', e.target.value)} disabled={!subcats.length}>
                <option value="">—</option>
                {subcats.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Libellé *</label>
            <input className="input" type="text" value={form.libelle} onChange={e => set('libelle', e.target.value)} placeholder="Ex: Carrefour, Loyer, Netflix…" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Compte</label>
              <select className="input" value={form.compte} onChange={e => set('compte', e.target.value)}>
                {COMPTES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Montant (€) *</label>
              <input className="input" type="number" step="0.01" min="0" value={form.montant}
                onChange={e => set('montant', e.target.value)} placeholder="0.00" required />
            </div>
          </div>
          {err && <p className="text-red-600 text-xs bg-red-50 p-2 rounded-lg">{err}</p>}
          <div className="flex gap-2 pt-1">
            <button className="btn-ghost flex-1" type="button" onClick={onCancel}>Annuler</button>
            <button className="btn-primary flex-1 justify-center" disabled={busy}>
              <Check size={15} className="mr-1"/> {busy ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Transactions() {
  const { transactions, setTransactions, loadData, annee } = useFinance()
  const [modal, setModal]     = useState(null)   // null | 'new' | {tx}
  const [search, setSearch]   = useState('')
  const [filterType, setFType] = useState('')
  const [filterCat, setFCat]  = useState('')
  const [filterMois, setFMois] = useState('')

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      if (filterType && t.type !== filterType)       return false
      if (filterCat  && t.categorie !== filterCat)   return false
      if (filterMois) {
        const m = new Date(t.date).getMonth() + 1
        if (m !== Number(filterMois))                return false
      }
      if (search) {
        const q = search.toLowerCase()
        return (t.libelle ?? '').toLowerCase().includes(q) ||
               (t.categorie ?? '').toLowerCase().includes(q)
      }
      return true
    })
  }, [transactions, filterType, filterCat, filterMois, search])

  const totalFiltered = filtered.reduce((s, t) => s + (t.type === 'Dépense' ? Number(t.montant) : 0), 0)

  const handleSave = async () => {
    setModal(null)
    await loadData()
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette transaction ?')) return
    await deleteTransaction(id)
    await loadData()
  }

  return (
    <div className="space-y-4">
      {modal && <TxForm initial={modal === 'new' ? {} : modal} onSave={handleSave} onCancel={() => setModal(null)} />}

      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold text-navy hidden md:block">Transactions {annee}</h1>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-1.5">
          <Plus size={16}/> Ajouter
        </button>
      </div>

      {/* Filtres */}
      <div className="card p-3">
        <div className="flex flex-wrap gap-2 items-center">
          <Filter size={14} className="text-gray-400 shrink-0" />
          <input className="input flex-1 min-w-[140px] max-w-xs" placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="input w-auto" value={filterType} onChange={e => setFType(e.target.value)}>
            <option value="">Tous types</option>
            {['Dépense','Revenu','Transfert'].map(t => <option key={t}>{t}</option>)}
          </select>
          <select className="input w-auto" value={filterCat} onChange={e => setFCat(e.target.value)}>
            <option value="">Toutes catégories</option>
            {Object.keys(CATEGORIES).map(c => <option key={c}>{c}</option>)}
          </select>
          <select className="input w-auto" value={filterMois} onChange={e => setFMois(e.target.value)}>
            <option value="">Tous mois</option>
            {MOIS.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
          </select>
          {(search || filterType || filterCat || filterMois) && (
            <button onClick={() => { setSearch(''); setFType(''); setFCat(''); setFMois('') }}
              className="text-xs text-gray-400 hover:text-gray-600 underline">Réinitialiser</button>
          )}
        </div>
        <div className="mt-2 text-xs text-gray-400">
          {filtered.length} transaction(s) — dépenses filtrées : <span className="font-semibold text-red-600">{fmtDec(totalFiltered)}</span>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-head">Date</th>
                <th className="table-head">Type</th>
                <th className="table-head hidden sm:table-cell">Catégorie</th>
                <th className="table-head hidden lg:table-cell">Sous-cat</th>
                <th className="table-head">Libellé</th>
                <th className="table-head hidden md:table-cell">Compte</th>
                <th className="table-head text-right">Montant</th>
                <th className="table-head"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-gray-400 text-sm">
                  Aucune transaction — <button className="text-blue-600 underline" onClick={() => setModal('new')}>ajouter la première</button>
                </td></tr>
              )}
              {filtered.map(tx => (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="table-cell text-xs text-gray-500 whitespace-nowrap">
                    {new Date(tx.date).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="table-cell"><TypeBadge type={tx.type}/></td>
                  <td className="table-cell hidden sm:table-cell text-xs text-gray-600">{tx.categorie || '—'}</td>
                  <td className="table-cell hidden lg:table-cell text-xs text-gray-400">{tx.sous_categorie || '—'}</td>
                  <td className="table-cell font-medium text-gray-800 max-w-[180px] truncate">{tx.libelle}</td>
                  <td className="table-cell hidden md:table-cell text-xs text-gray-400">{tx.compte || '—'}</td>
                  <td className={`table-cell text-right font-semibold text-sm ${tx.type === 'Dépense' ? 'text-red-600' : tx.type === 'Revenu' ? 'text-green-600' : 'text-blue-600'}`}>
                    {tx.type === 'Dépense' ? '−' : tx.type === 'Revenu' ? '+' : ''}{fmtDec(tx.montant)}
                  </td>
                  <td className="table-cell">
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setModal(tx)} className="p-1.5 hover:bg-gray-200 rounded text-gray-500"><Pencil size={13}/></button>
                      <button onClick={() => handleDelete(tx.id)} className="p-1.5 hover:bg-red-100 rounded text-red-500"><Trash2 size={13}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
