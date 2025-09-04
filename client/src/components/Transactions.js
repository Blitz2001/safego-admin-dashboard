import React, { useState, useEffect } from 'react';
import axios from '../utils/api';
import { FaSearch, FaDownload, FaPlus, FaTrash, FaEye } from 'react-icons/fa';
import TransactionForm from './TransactionForm';
import { exportToCSV, prepareTransactionData } from '../utils/exportUtils';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('/api/transactions');
      setTransactions(response.data.transactions || []);
    } catch (error) {
      setError('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransaction = () => {
    setSelectedTransaction(null);
    setShowForm(true);
  };

  const handleViewTransaction = (transaction) => {
    setSelectedTransaction(transaction);
    setShowDetails(true);
  };

  const handleDeleteTransaction = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/transactions/${id}`);
        fetchTransactions();
      } catch (error) {
        setError('Failed to delete transaction');
      }
    }
  };

  const handleExport = () => {
    const exportData = prepareTransactionData(filteredTransactions);
    exportToCSV(exportData, 'transactions');
  };

  const handleFormSave = () => {
    setShowForm(false);
    setSelectedTransaction(null);
    fetchTransactions();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setSelectedTransaction(null);
  };

  const handleDetailsClose = () => {
    setShowDetails(false);
    setSelectedTransaction(null);
  };

  const filteredTransactions = transactions.filter(transaction =>
    transaction.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.receiptNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="loading">Loading transactions...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>Transactions</h1>
        <p>Manage financial transactions</p>
      </div>

      <div className="action-bar">
        <div className="search-bar">
          <FaSearch />
          <input
            type="text"
            placeholder="Search by student name or receipt number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <button className="btn btn-primary" style={{ marginRight: '10px' }} onClick={handleExport}>
            <FaDownload /> Export CSV
          </button>
          <button className="btn btn-success" onClick={handleAddTransaction}>
            <FaPlus /> Add Transaction
          </button>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>RECEIPT #</th>
              <th>STUDENT</th>
              <th>AMOUNT</th>
              <th>DATE</th>
              <th>STATUS</th>
              <th>PAYMENT METHOD</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((transaction) => (
              <tr key={transaction._id}>
                <td>{transaction.receiptNumber}</td>
                <td>{transaction.studentName}</td>
                <td>${transaction.amount}</td>
                <td>{new Date(transaction.createdAt).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge status-${transaction.status}`}>
                    {transaction.status}
                  </span>
                </td>
                <td>{transaction.paymentMethod}</td>
                <td>
                  <button 
                    className="btn" 
                    style={{ marginRight: '5px', padding: '5px' }}
                    onClick={() => handleViewTransaction(transaction)}
                    title="View Details"
                  >
                    <FaEye />
                  </button>
                  <button 
                    className="btn btn-danger" 
                    style={{ padding: '5px' }}
                    onClick={() => handleDeleteTransaction(transaction._id)}
                    title="Delete Transaction"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <TransactionForm
          transaction={selectedTransaction}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}

      {showDetails && selectedTransaction && (
        <TransactionDetails
          transaction={selectedTransaction}
          onClose={handleDetailsClose}
        />
      )}
    </div>
  );
};

// Transaction Details Modal Component
const TransactionDetails = ({ transaction, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Transaction Details</h2>
          <button onClick={onClose} className="btn btn-icon">
            <FaEye />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Receipt Number</label>
            <p>{transaction.receiptNumber}</p>
          </div>

          <div className="form-group">
            <label>Student Name</label>
            <p>{transaction.studentName}</p>
          </div>

          <div className="form-group">
            <label>Amount</label>
            <p>${transaction.amount}</p>
          </div>

          <div className="form-group">
            <label>Status</label>
            <p>
              <span className={`status-badge status-${transaction.status}`}>
                {transaction.status}
              </span>
            </p>
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <p>{transaction.paymentMethod}</p>
          </div>

          <div className="form-group">
            <label>Transaction Type</label>
            <p>{transaction.transactionType}</p>
          </div>

          <div className="form-group">
            <label>Route</label>
            <p>{transaction.route || 'N/A'}</p>
          </div>

          <div className="form-group">
            <label>Description</label>
            <p>{transaction.description || 'N/A'}</p>
          </div>

          <div className="form-group">
            <label>Date Created</label>
            <p>{new Date(transaction.createdAt).toLocaleString()}</p>
          </div>

          {transaction.updatedAt && transaction.updatedAt !== transaction.createdAt && (
            <div className="form-group">
              <label>Last Updated</label>
              <p>{new Date(transaction.updatedAt).toLocaleString()}</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
