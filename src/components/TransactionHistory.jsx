import React from 'react';
import { History, ArrowDownLeft, ArrowUpRight, Send, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const TransactionHistory = ({ transactions, onRefresh }) => {
  const getTypeBadge = (type) => {
    switch (type) {
      case 'DEPOSIT':
        return <span className="type-badge badge-deposit"><ArrowDownLeft size={14} /> Deposit</span>;
      case 'WITHDRAWAL':
        return <span className="type-badge badge-withdraw"><ArrowUpRight size={14} /> Withdrawal</span>;
      case 'TRANSFER':
        return <span className="type-badge badge-transfer"><Send size={14} /> Transfer</span>;
      default:
        return <span className="type-badge">{type}</span>;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="status-tag status-completed"><CheckCircle size={12} /> Completed</span>;
      case 'PENDING':
        return <span className="status-tag status-pending"><Clock size={12} /> Pending</span>;
      default:
        return <span className="status-tag status-failed"><AlertCircle size={12} /> {status}</span>;
    }
  };

  return (
    <div className="history-section">
      <div className="section-header">
        <div className="title-with-icon">
          <History className="section-icon" />
          <h3>Transaction History</h3>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="empty-state">
          <p>No transaction history recorded yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="history-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Source / Destination</th>
                <th>Status</th>
                <th>Description</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((txn) => (
                <tr key={txn.id}>
                  <td className="font-mono text-xs font-bold">{txn.reference}</td>
                  <td>{getTypeBadge(txn.type)}</td>
                  <td className="font-semibold">
                    ${parseFloat(txn.amount).toFixed(2)}
                  </td>
                  <td>
                    {txn.source_wallet && <span>From: #{txn.source_wallet.id} </span>}
                    {txn.destination_wallet && <span>To: #{txn.destination_wallet.id}</span>}
                  </td>
                  <td>{getStatusBadge(txn.status)}</td>
                  <td className="text-sm text-gray-300">{txn.description || '-'}</td>
                  <td className="text-xs text-gray-400">
                    {new Date(txn.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
