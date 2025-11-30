import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './AdminTransactions.css';

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchTransactions();
  }, [filterMonth, filterYear]);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('/api/transactions', {
        params: { month: filterMonth, year: filterYear }
      });
      setTransactions(response.data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const parseItemsList = (itemsList) => {
    if (typeof itemsList === 'string') {
      try {
        return JSON.parse(itemsList);
      } catch {
        return [];
      }
    }
    return itemsList || [];
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="admin-transactions">
      <header className="page-header">
        <h1>Transactions</h1>
        <Link to="/admin/dashboard" className="back-link">← Back to Dashboard</Link>
      </header>

      <div className="transactions-container">
        <div className="filters">
          <div className="filter-group">
            <label>Month:</label>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(parseInt(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                <option key={month} value={month}>
                  {new Date(2000, month - 1).toLocaleString('default', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Year:</label>
            <input
              type="number"
              value={filterYear}
              onChange={(e) => setFilterYear(parseInt(e.target.value))}
              min="2020"
              max={new Date().getFullYear() + 1}
            />
          </div>
        </div>

        <div className="transactions-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>Total</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>
                    No transactions found for this period
                  </td>
                </tr>
              ) : (
                transactions.map(transaction => {
                  const items = parseItemsList(transaction.items_list);
                  return (
                    <tr key={transaction.id}>
                      <td>#{transaction.id}</td>
                      <td>
                        <ul className="items-list">
                          {items.map((item, index) => (
                            <li key={index}>
                              {item.name || item.menuItemName} x {item.quantity}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td>₹{transaction.subtotal.toFixed(2)}</td>
                      <td><strong>₹{transaction.total.toFixed(2)}</strong></td>
                      <td>{new Date(transaction.timestamp).toLocaleString()}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminTransactions;

