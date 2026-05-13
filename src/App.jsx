import { Routes, Route, Navigate } from "react-router-dom";
import { useFinance } from "./context/FinanceContext";
import Layout from "./components/Layout";
import Auth from "./components/Auth";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Revenus from "./pages/Revenus";
import Budget from "./pages/Budget";
import Synthese from "./pages/Synthese";
import { Analytics } from "@vercel/analytics/react";

export default function App() {
  const { user, loading } = useFinance();

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-4">💰</div>
          <p className="text-gray-500 text-sm">Chargement...</p>
        </div>
      </div>
    );

  if (!user) return <Auth />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/revenus" element={<Revenus />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/synthese" element={<Synthese />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Analytics />
    </Layout>
  );
}
