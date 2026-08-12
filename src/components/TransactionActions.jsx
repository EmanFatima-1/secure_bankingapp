import React, { useState } from 'react';
import api from '../services/api';
import { ArrowDownLeft, ArrowUpRight, Send, Key } from 'lucide-react';

const TransactionActions = ({ wallets, onTransactionSuccess }) => {
  const [activeTab, setActiveTab] = useState('deposit'); // deposit | withdraw | transfer

  // Form inputs
  const [selectedWalletId, setSelectedWalletId] = useState(wallets[0]?.id || '');
  const [targetWalletId, setTargetWalletId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Update selectedWalletId if wallets array updates and selected is invalid
  React.useEffect(() => {
    if (wallets.length > 0 && !wallets.some(w => w.id === Number(selectedWalletId))) {
      setSelectedWalletId(wallets[0].id);
    }
  }, [wallets, selectedWalletId]);

  const generateIdempotencyKey = () => {
    const key = 'IDEM-' + Math.random().toString(36).substring(2, 11).toUpperCase();
    setIdempotencyKey(key);
  };

  const resetForm = () => {
    setAmount('');
    setDescription('');
    setIdempotencyKey('');
    setTargetWalletId('');
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    const payload = {
      amount: parseFloat(amount),
      description: description || undefined,
      idempotency_key: idempotencyKey || undefined,
    };

    try {
      let endpoint = '';
      if (activeTab === 'deposit') {
        endpoint = '/wallets/deposit/';
        payload.wallet_id = Number(selectedWalletId);
      } else if (activeTab === 'withdraw') {
        endpoint = '/wallets/withdraw/';
        payload.wallet_id = Number(selectedWalletId);
      } else if (activeTab === 'transfer') {
        endpoint = '/wallets/transfer/';
        payload.source_wallet_id = Number(selectedWalletId);
        payload.destination_wallet_id = Number(targetWalletId);
      }

      const res = await api.post(endpoint, payload);
      setSuccessMsg(`Transaction successful! Reference: ${res.data.reference}`);
      resetForm();
      onTransactionSuccess();
    } catch (err) {
      const msg = err.response?.data?.detail ||
                  (typeof err.response?.data === 'object'
                    ? Object.entries(err.response.data).map(([k, v]) => `${k}: ${v}`).join(', ')
                    : 'Transaction failed.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (wallets.length === 0) {
    return (
      <div className="action-card empty-card">
        <p>Create a wallet above to start making deposits, withdrawals, and transfers.</p>
      </div>
    );
  }

  return (
    <div className="action-card">
      <div className="action-tabs">
        <button
          className={`action-tab ${activeTab === 'deposit' ? 'active' : ''}`}
          onClick={() => { setActiveTab('deposit'); resetForm(); setSuccessMsg(null); }}
        >
          <ArrowDownLeft size={18} /> Deposit
        </button>
        <button
          className={`action-tab ${activeTab === 'withdraw' ? 'active' : ''}`}
          onClick={() => { setActiveTab('withdraw'); resetForm(); setSuccessMsg(null); }}
        >
          <ArrowUpRight size={18} /> Withdraw
        </button>
        <button
          className={`action-tab ${activeTab === 'transfer' ? 'active' : ''}`}
          onClick={() => { setActiveTab('transfer'); resetForm(); setSuccessMsg(null); }}
        >
          <Send size={18} /> Transfer
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <form onSubmit={handleSubmit} className="action-form">
        <div className="form-row">
          <div className="form-group flex-1">
            <label>{activeTab === 'transfer' ? 'Source Wallet' : 'Target Wallet'}</label>
            <select
              value={selectedWalletId}
              onChange={(e) => setSelectedWalletId(e.target.value)}
            >
              {wallets.map(w => (
                <option key={w.id} value={w.id}>
                  Wallet #{w.id} - ({w.currency}) - Balance: {parseFloat(w.balance).toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          {activeTab === 'transfer' && (
            <div className="form-group flex-1">
              <label>Destination Wallet ID</label>
              <input
                type="number"
                required
                placeholder="e.g. 2"
                value={targetWalletId}
                onChange={(e) => setTargetWalletId(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="form-row">
          <div className="form-group flex-1">
            <label>Amount</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="form-group flex-1">
            <label>Description (Optional)</label>
            <input
              type="text"
              placeholder={`Reason for ${activeTab}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <div className="label-with-action">
            <label>Idempotency Key (Optional)</label>
            <button type="button" className="btn-link" onClick={generateIdempotencyKey}>
              <Key size={14} /> Auto-Generate
            </button>
          </div>
          <input
            type="text"
            placeholder="Unique key to prevent duplicate execution"
            value={idempotencyKey}
            onChange={(e) => setIdempotencyKey(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary btn-block" disabled={loading}>
          {loading ? 'Processing Transaction...' : `Confirm ${activeTab.toUpperCase()}`}
        </button>
      </form>
    </div>
  );
};

export default TransactionActions;
