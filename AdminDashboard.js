import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="header-actions">
          <span>Welcome, {user?.username}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="dashboard-grid">
        <Link to="/admin/menu" className="dashboard-card">
          <h2>Menu Management</h2>
          <p>Add, edit, and delete menu items</p>
        </Link>

        <Link to="/admin/stock" className="dashboard-card">
          <h2>Stock Management</h2>
          <p>Manage inventory and stock items</p>
        </Link>

        <Link to="/admin/settings" className="dashboard-card">
          <h2>Settings</h2>
          <p>Configure theme, logo, and UPI settings</p>
        </Link>

        <Link to="/admin/transactions" className="dashboard-card">
          <h2>Transactions</h2>
          <p>View all transaction records</p>
        </Link>

        <Link to="/admin/sales" className="dashboard-card">
          <h2>Monthly Sales</h2>
          <p>View monthly sales reports</p>
        </Link>

        <Link to="/" className="dashboard-card">
          <h2>Customer View</h2>
          <p>Preview customer interface</p>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;

