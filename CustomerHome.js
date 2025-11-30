import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { getImageUrl } from '../utils/config';
import './CustomerHome.css';

const CustomerHome = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('Breakfast');
  const [loading, setLoading] = useState(true);
  const { settings } = useSettings();
  const { addToCart } = useCart();
  const navigate = useNavigate();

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

  const filteredItems = menuItems.filter(item => item.category === activeCategory);

  const handleAddToCart = (item) => {
    if (item.stock_available <= 0) {
      alert('This item is out of stock!');
      return;
    }
    addToCart(item);
  };

  const themeColor = settings?.theme_color || '#007bff';
  const fontFamily = settings?.font_family || 'Arial';
  const fontSize = settings?.font_size || 16;

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div
      className="customer-home"
      style={{
        fontFamily: fontFamily,
        fontSize: `${fontSize}px`
      }}
    >
      <header className="customer-header">
        {settings?.logo && (
          <img
            src={getImageUrl(settings.logo)}
            alt="Logo"
            className={`header-logo ${settings.logo_shape || 'circle'}`}
          />
        )}
        <h1>Restaurant Menu</h1>
        <button
          onClick={() => navigate('/cart')}
          className="cart-button"
          style={{ backgroundColor: themeColor }}
        >
          Cart 🛒
        </button>
      </header>

      <div className="category-tabs">
        <button
          onClick={() => setActiveCategory('Breakfast')}
          className={`tab ${activeCategory === 'Breakfast' ? 'active' : ''}`}
          style={{
            backgroundColor: activeCategory === 'Breakfast' ? themeColor : '#f0f0f0',
            color: activeCategory === 'Breakfast' ? 'white' : '#333'
          }}
        >
          Breakfast
        </button>
        <button
          onClick={() => setActiveCategory('Lunch')}
          className={`tab ${activeCategory === 'Lunch' ? 'active' : ''}`}
          style={{
            backgroundColor: activeCategory === 'Lunch' ? themeColor : '#f0f0f0',
            color: activeCategory === 'Lunch' ? 'white' : '#333'
          }}
        >
          Lunch
        </button>
        <button
          onClick={() => setActiveCategory('Snacks')}
          className={`tab ${activeCategory === 'Snacks' ? 'active' : ''}`}
          style={{
            backgroundColor: activeCategory === 'Snacks' ? themeColor : '#f0f0f0',
            color: activeCategory === 'Snacks' ? 'white' : '#333'
          }}
        >
          Snacks
        </button>
      </div>

      <div className="menu-grid">
        {filteredItems.map(item => (
          <div key={item.id} className="menu-card">
            {item.image && (
              <img
                src={getImageUrl(item.image)}
                alt={item.name}
                className="menu-image"
              />
            )}
            <div className="menu-info">
              <h3>{item.name}</h3>
              <p className="menu-price">₹{item.price}</p>
              {item.stock_available <= 0 ? (
                <p className="out-of-stock">Out of Stock ❌</p>
              ) : (
                <button
                  onClick={() => handleAddToCart(item)}
                  className="add-button"
                  style={{ backgroundColor: themeColor }}
                >
                  Add to Cart
                </button>
              )}
            </div>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <p className="no-items">No items available in this category</p>
        )}
      </div>
    </div>
  );
};

export default CustomerHome;

