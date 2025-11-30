import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useSettings } from '../context/SettingsContext';
import './AdminStock.css';

const AdminStock = () => {
  const [stockItems, setStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    item_name: '',
    quantity: '',
    unit: 'pieces'
  });
  const { settings } = useSettings();

  useEffect(() => {
    fetchStockItems();
  }, []);

  const fetchStockItems = async () => {
    try {
      const response = await axios.get('/api/stock');
      setStockItems(response.data);
    } catch (error) {
      console.error('Failed to fetch stock items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await axios.put(`/api/stock/${editingItem.id}`, formData);
      } else {
        await axios.post('/api/stock', formData);
      }

      fetchStockItems();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to save stock item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      item_name: item.item_name,
      quantity: item.quantity.toString(),
      unit: item.unit
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this stock item?')) return;
    
    try {
      await axios.delete(`/api/stock/${id}`);
      fetchStockItems();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to delete stock item');
    }
  };

  const resetForm = () => {
    setFormData({
      item_name: '',
      quantity: '',
      unit: 'pieces'
    });
    setEditingItem(null);
    setShowForm(false);
  };

  const themeColor = settings?.theme_color || '#007bff';

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="admin-stock">
      <header className="page-header">
        <h1>Stock Management</h1>
        <Link to="/admin/dashboard" className="back-link">← Back to Dashboard</Link>
      </header>

      <div className="stock-container">
        <button
          onClick={() => setShowForm(!showForm)}
          className="add-button"
          style={{ backgroundColor: themeColor }}
        >
          {showForm ? 'Cancel' : '+ Add Stock Item'}
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} className="stock-form">
            <h2>{editingItem ? 'Edit' : 'Add'} Stock Item</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Item Name *</label>
                <input
                  type="text"
                  name="item_name"
                  value={formData.item_name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  step="0.01"
                  required
                />
              </div>
              <div className="form-group">
                <label>Unit *</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  required
                >
                  <option value="kg">kg</option>
                  <option value="liters">liters</option>
                  <option value="packets">packets</option>
                  <option value="pieces">pieces</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" style={{ backgroundColor: themeColor }}>
                {editingItem ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        )}

        <div className="stock-table">
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stockItems.map(item => (
                <tr key={item.id}>
                  <td>{item.item_name}</td>
                  <td>{item.quantity}</td>
                  <td>{item.unit}</td>
                  <td>{new Date(item.updated_date).toLocaleString()}</td>
                  <td>
                    <button
                      onClick={() => handleEdit(item)}
                      className="edit-btn"
                      style={{ backgroundColor: themeColor }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminStock;

