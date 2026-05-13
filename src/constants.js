export const MOIS = [
  'Janvier','Février','Mars','Avril','Mai','Juin',
  'Juillet','Août','Septembre','Octobre','Novembre','Décembre',
]

export const CATEGORIES = {
  'Logement':         ['Loyer/Crédit','Charges copro','Électricité','Gaz','Eau','Internet/Box','Assurance habitation','Travaux/Entretien'],
  'Alimentation':     ['Courses','Restaurants','Livraisons','Cafés/Bars'],
  'Transport':        ['Carburant','Péage','Parking','Entretien voiture','Assurance auto','Transport public','Taxi/VTC'],
  'Santé':            ['Mutuelle','Médecin/Spécialiste','Pharmacie','Dentiste/Optique'],
  'Loisirs':          ['Streaming/Abonnements','Sorties/Cinéma','Sport/Salle','Hobbies','Livres/Jeux'],
  'Shopping':         ['Vêtements','Électronique','Maison/Déco','Cadeaux'],
  'Voyages':          ['Transport voyage','Hébergement','Activités','Restauration voyage'],
  'Famille':          ['Cadeaux famille','Soutien famille','Évènements'],
  'Impôts & Taxes':   ['Impôt revenu','Taxe foncière','Autres taxes'],
  'Banque & Frais':   ['Frais bancaires','Intérêts crédit','Assurances diverses'],
  'Épargne & Invest': ['Livret A/LDDS','CTO/PEA','Assurance vie','Crypto','Autre épargne'],
  'Divers':           ['Imprévu','Autres'],
}

export const TYPES_TX = ['Dépense', 'Revenu', 'Transfert']

export const COMPTES = [
  'Compte courant','Livret A','LDDS','PEA','Assurance vie','Espèces','Crypto',
]

export const REVENUS_TYPES = [
  'Salaire net','Prime','Heures sup','Remboursement frais',
  'Cadeaux/Aides','Dividendes/Intérêts','Autres revenus',
]

export const BUDGET_DEFAULT = {
  'Logement': 1100, 'Alimentation': 450, 'Transport': 250,
  'Santé': 80, 'Loisirs': 120, 'Shopping': 150,
  'Voyages': 200, 'Famille': 80, 'Impôts & Taxes': 250,
  'Banque & Frais': 20, 'Épargne & Invest': 600, 'Divers': 100,
}

export const CAT_COLORS = {
  'Logement': '#2E75B6', 'Alimentation': '#70AD47', 'Transport': '#ED7D31',
  'Santé': '#FF0000', 'Loisirs': '#7030A0', 'Shopping': '#00B0F0',
  'Voyages': '#FFC000', 'Famille': '#FF7C80', 'Impôts & Taxes': '#404040',
  'Banque & Frais': '#595959', 'Épargne & Invest': '#375623', 'Divers': '#808080',
}

export const fmt = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n ?? 0)

export const fmtDec = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n ?? 0)

export const fmtPct = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 }).format(n ?? 0)

export const ANNEE = new Date().getFullYear()
