import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { CreditCard, PlusCircle, RefreshCw } from 'lucide-react';

const WalletList = ({ wallets, onRefresh }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCreateWallet = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/wallets/', { currency, status: 'ACTIVE' });
      setShowCreateModal(false);
      onRefresh();
    } catch (err) {
      const msg = err.response?.data?.non_field_errors?.[0] ||
                  err.response?.data?.detail ||
                  'Failed to create wallet. (Note: A user can only have one ACTIVE wallet per currency)';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wallets-section">
      <div className="section-header">
        <div className="title-with-icon">
          <CreditCard className="section-icon" />
          <h3>Your Wallets</h3>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={onRefresh} title="Refresh Wallets">
            <RefreshCw size={16} />
          </button>
          <button className="btn-primary-sm" onClick={() => { setShowCreateModal(true); setError(null); }}>
            <PlusCircle size={16} /> New Wallet
          </button>
        </div>
      </div>

      {wallets.length === 0 ? (
        <div className="empty-state">
          <p>No wallets found. Create a new wallet to start managing your funds!</p>
        </div>
      ) : (
        <div className="wallets-grid">
          {wallets.map((wallet) => (
            <div key={wallet.id} className="wallet-card">
              <div className="wallet-card-header">
                <span className="wallet-id">ID: #{wallet.id}</span>
                <span className={`status-badge status-${wallet.status.toLowerCase()}`}>
                  {wallet.status}
                </span>
              </div>
              <div className="wallet-card-body">
                <span className="currency-tag">{wallet.currency}</span>
                <div className="balance-display">
                  <span className="balance-label">Balance</span>
                  <span className="balance-value">
                    {parseFloat(wallet.balance).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Create New Wallet</h4>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>&times;</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleCreateWallet}>
              <div className="form-group">
                <label>Select Currency</label>
                <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="USD">USD - US Dollar</option>
                  <option value="PKR">PKR - Pakistani Rupee</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Wallet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletList;
