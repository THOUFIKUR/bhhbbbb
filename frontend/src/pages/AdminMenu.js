import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useSettings } from '../context/SettingsContext';
import { getImageUrl } from '../utils/config';
import './AdminMenu.css';

const AdminMenu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Breakfast',
    stock_available: '0',
    image: null
  });
  const { settings } = useSettings();

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get('/api/menu');
      setMenuItems(response.data);
    } catch (error) {
      console.error('Failed to fetch menu items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      setFormData({ ...formData, image: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('price', formData.price);
      data.append('category', formData.category);
      data.append('stock_available', formData.stock_available);
      if (formData.image) {
        data.append('image', formData.image);
      }

      if (editingItem) {
        await axios.put(`/api/menu/${editingItem.id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axios.post('/api/menu', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      fetchMenuItems();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to save menu item');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      price: item.price,
      category: item.category,
      stock_available: item.stock_available.toString(),
      image: null
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      await axios.delete(`/api/menu/${id}`);
      fetchMenuItems();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to delete menu item');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      category: 'Breakfast',
      stock_available: '0',
      image: null
    });
    setEditingItem(null);
    setShowForm(false);
  };

  const themeColor = settings?.theme_color || '#007bff';

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="admin-menu">
      <header className="page-header">
        <h1>Menu Management</h1>
        <Link to="/admin/dashboard" className="back-link">← Back to Dashboard</Link>
      </header>

      <div className="menu-container">
        <button
          onClick={() => setShowForm(!showForm)}
          className="add-button"
          style={{ backgroundColor: themeColor }}
        >
          {showForm ? 'Cancel' : '+ Add Menu Item'}
        </button>

        {showForm && (
          <form onSubmit={handleSubmit} className="menu-form">
            <h2>{editingItem ? 'Edit' : 'Add'} Menu Item</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Price (₹) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  step="0.01"
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Snacks">Snacks</option>
                </select>
              </div>
              <div className="form-group">
                <label>Stock Available</label>
                <input
                  type="number"
                  name="stock_available"
                  value={formData.stock_available}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Image</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleInputChange}
              />
            </div>
            <div className="form-actions">
              <button type="submit" style={{ backgroundColor: themeColor }}>
                {editingItem ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        )}

        <div className="menu-items-grid">
          {menuItems.map(item => (
            <div key={item.id} className="menu-item-card">
              {item.image && (
                <img
                  src={getImageUrl(item.image)}
                  alt={item.name}
                  className="menu-item-image"
                />
              )}
              <div className="menu-item-info">
                <h3>{item.name}</h3>
                <p className="price">₹{item.price}</p>
                <p className="category">{item.category}</p>
                <p className="stock">
                  Stock: {item.stock_available > 0 ? item.stock_available : 'Out of Stock ❌'}
                </p>
              </div>
              <div className="menu-item-actions">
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
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminMenu;

