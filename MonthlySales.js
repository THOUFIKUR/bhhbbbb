import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSettings } from '../context/SettingsContext';
import { getImageUrl } from '../utils/config';
import './MonthlySales.css';

const MonthlySales = () => {
  const [sales, setSales] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [showPrintModal, setShowPrintModal] = useState(false);
  const { settings } = useSettings();
  const navigate = useNavigate();

  useEffect(() => {
    fetchSales();
    fetchTransactions();
  }, [filterMonth, filterYear]);

  const fetchSales = async () => {
    try {
      const response = await axios.get('/api/transactions/sales', {
        params: { month: filterMonth, year: filterYear }
      });
      setSales(response.data);
    } catch (error) {
      console.error('Failed to fetch sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('/api/transactions', {
        params: { month: filterMonth, year: filterYear }
      });
      setTransactions(response.data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    }
  };

  const handleRefresh = () => {
    setShowPrintModal(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLeave = () => {
    setShowPrintModal(false);
  };

  const monthName = new Date(2000, filterMonth - 1).toLocaleString('default', { month: 'long' });

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="monthly-sales">
      <header className="page-header">
        <h1>Monthly Sales Report</h1>
        <Link to="/admin/dashboard" className="back-link">← Back to Dashboard</Link>
      </header>

      <div className="sales-container">
        <div className="filters">
          <div className="filter-group">
            <label>Month:</label>
            <select
              value={filterMonth}
              onChange={(e) => {
                setFilterMonth(parseInt(e.target.value));
                setLoading(true);
              }}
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
              onChange={(e) => {
                setFilterYear(parseInt(e.target.value));
                setLoading(true);
              }}
              min="2020"
              max={new Date().getFullYear() + 1}
            />
          </div>
          <button
            onClick={handleRefresh}
            className="refresh-button"
            style={{ backgroundColor: settings?.theme_color || '#007bff' }}
          >
            Refresh
          </button>
        </div>

        {sales && (
          <div className="sales-summary">
            <h2>Sales Summary for {monthName} {filterYear}</h2>
            <div className="summary-cards">
              <div className="summary-card">
                <h3>Total Transactions</h3>
                <p className="big-number">{sales.total_transactions}</p>
              </div>
              <div className="summary-card">
                <h3>Total Sales</h3>
                <p className="big-number">₹{sales.total_sales.toFixed(2)}</p>
              </div>
              <div className="summary-card">
                <h3>Average Sale</h3>
                <p className="big-number">₹{sales.average_sale.toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}

        {showPrintModal && (
          <div className="print-modal">
            <div className="print-content">
              <h2>Print Transactions for {monthName} {filterYear}</h2>
              <div className="print-actions">
                <button onClick={handlePrint} className="print-button">
                  Print
                </button>
                <button onClick={handleLeave} className="leave-button">
                  Leave
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="printable-transactions" id="printable-area">
          <div className="print-header">
            {settings?.logo && (
              <img
                src={getImageUrl(settings.logo)}
                alt="Logo"
                className={`print-logo ${settings.logo_shape || 'circle'}`}
                style={{ float: settings.logo_position || 'left' }}
              />
            )}
            <h2>Monthly Sales Report</h2>
            <p>{monthName} {filterYear}</p>
          </div>
          <table className="print-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(transaction => {
                const items = typeof transaction.items_list === 'string' 
                  ? JSON.parse(transaction.items_list) 
                  : transaction.items_list || [];
                return (
                  <tr key={transaction.id}>
                    <td>#{transaction.id}</td>
                    <td>
                      {items.map((item, idx) => (
                        <span key={idx}>
                          {item.name || item.menuItemName} x{item.quantity}{idx < items.length - 1 ? ', ' : ''}
                        </span>
                      ))}
                    </td>
                    <td>₹{transaction.subtotal.toFixed(2)}</td>
                    <td>₹{transaction.total.toFixed(2)}</td>
                    <td>{new Date(transaction.timestamp).toLocaleDateString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-area,
          #printable-area * {
            visibility: visible;
          }
          #printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print-modal {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default MonthlySales;

