import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthForms from './components/AuthForms';
import WalletList from './components/WalletList';
import TransactionActions from './components/TransactionActions';
import TransactionHistory from './components/TransactionHistory';
import api from './services/api';
import './App.css';

const MainDashboard = () => {
  const { user } = useContext(AuthContext);
  const [wallets, setWallets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWallets = useCallback(async () => {
    try {
      const res = await api.get('/wallets/');
      const data = res.data.results ? res.data.results : res.data;
      setWallets(data);
    } catch (err) {
      console.error('Failed to fetch wallets', err);
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      const res = await api.get('/wallets/transactions/');
      const data = res.data.results ? res.data.results : res.data;
      setTransactions(data);
    } catch (err) {
      console.error('Failed to fetch transactions', err);
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchWallets(), fetchTransactions()]);
    setLoading(false);
  }, [fetchWallets, fetchTransactions]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, loadDashboardData]);

  if (loading) {
    return (
      <div className="empty-state" style={{ margin: '4rem auto', maxWidth: '400px' }}>
        <p>Loading your banking dashboard...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <WalletList wallets={wallets} onRefresh={loadDashboardData} />
      <TransactionActions wallets={wallets} onTransactionSuccess={loadDashboardData} />
      <TransactionHistory transactions={transactions} onRefresh={loadDashboardData} />
    </div>
  );
};

const DashboardContent = () => {
  const { token } = useContext(AuthContext);
  return token ? <MainDashboard /> : <AuthForms />;
};

function App() {
  return (
    <AuthProvider>
      <div className="app">
        <Navbar />
        <DashboardContent />
      </div>
    </AuthProvider>
  );
}

export default App;
