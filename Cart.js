import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { getImageUrl, API_BASE_URL } from '../utils/config';
import './Cart.css';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, getTotal, getSubtotal } = useCart();
  const { settings } = useSettings();
  const [customItems, setCustomItems] = useState([]);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('0');
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  const handleAddCustomItem = () => {
    if (!customName.trim()) {
      alert('Please enter a custom item name');
      return;
    }
    const price = parseFloat(customPrice);
    if (price < 0 || price > 150) {
      alert('Price must be between ₹0 and ₹150');
      return;
    }

    setCustomItems([
      ...customItems,
      { id: `custom-${Date.now()}`, name: customName, price, quantity: 1, isCustom: true }
    ]);
    setCustomName('');
    setCustomPrice('0');
    setShowCustomForm(false);
  };

  const handleRemoveCustomItem = (id) => {
    setCustomItems(customItems.filter(item => item.id !== id));
  };

  const handleUpdateCustomQuantity = (id, quantity) => {
    if (quantity <= 0) {
      handleRemoveCustomItem(id);
      return;
    }
    setCustomItems(customItems.map(item =>
      item.id === id ? { ...item, quantity } : item
    ));
  };

  const handlePrintBill = async () => {
    if (cart.length === 0 && customItems.length === 0) {
      alert('Cart is empty!');
      return;
    }

    setProcessing(true);

    try {
      const allItems = [
        ...cart.map(item => ({
          menuItemId: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        ...customItems.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          isCustom: true
        }))
      ];

      const subtotal = getSubtotal() + customItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const total = subtotal;

      const response = await axios.post('/api/transactions', {
        items_list: allItems,
        subtotal,
        total
      });

      // Open print window
      const printWindow = window.open('', '_blank');
      printWindow.document.write(generateBillHTML(allItems, subtotal, total, response.data.id));
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);

      // Clear cart after successful transaction
      clearCart();
      setCustomItems([]);
      alert('Bill printed successfully!');
    } catch (error) {
      console.error('Failed to create transaction:', error);
      alert(error.response?.data?.error || 'Failed to print bill. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const generateBillHTML = (items, subtotal, total, transactionId) => {
    const logoHTML = settings?.logo
      ? `<img src="${getImageUrl(settings.logo)}" alt="Logo" class="bill-logo ${settings.logo_shape || 'circle'}" style="float: ${settings.logo_position || 'left'}; width: 80px; height: 80px; object-fit: cover; ${settings.logo_shape === 'circle' ? 'border-radius: 50%;' : 'border-radius: 5px;'} margin: 10px;">`
      : '';

    const qrHTML = settings?.qr_code_image
      ? `<div style="text-align: center; margin: 20px 0;"><img src="${getImageUrl(settings.qr_code_image)}" alt="QR Code" style="max-width: 200px;"></div>`
      : '';

    const upiHTML = settings?.upi_id
      ? `<p style="text-align: center; font-weight: bold;">UPI ID: ${settings.upi_id}</p>`
      : '';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bill - Transaction #${transactionId}</title>
          <style>
            body {
              font-family: ${settings?.font_family || 'Arial'};
              font-size: ${settings?.font_size || 16}px;
              max-width: 400px;
              margin: 20px auto;
              padding: 20px;
              border: 1px solid #ddd;
            }
            .bill-header {
              text-align: center;
              margin-bottom: 20px;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
            }
            .bill-items {
              margin: 20px 0;
            }
            .bill-item {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              border-bottom: 1px solid #eee;
            }
            .bill-total {
              margin-top: 20px;
              padding-top: 10px;
              border-top: 2px solid #333;
            }
            .bill-total-row {
              display: flex;
              justify-content: space-between;
              font-weight: bold;
              font-size: 18px;
              margin: 5px 0;
            }
            .bill-footer {
              text-align: center;
              margin-top: 20px;
              font-size: 12px;
              color: #666;
            }
            @media print {
              body {
                border: none;
              }
            }
          </style>
        </head>
        <body>
          ${logoHTML}
          <div class="bill-header">
            <h2>Restaurant Bill</h2>
            <p>Transaction #${transactionId}</p>
            <p>${new Date().toLocaleString()}</p>
          </div>
          <div class="bill-items">
            ${items.map(item => `
              <div class="bill-item">
                <span>${item.name} x ${item.quantity}</span>
                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            `).join('')}
          </div>
          <div class="bill-total">
            <div class="bill-total-row">
              <span>Total:</span>
              <span>₹${total.toFixed(2)}</span>
            </div>
          </div>
          ${upiHTML}
          ${qrHTML}
          <div class="bill-footer">
            <p>Thank you for your visit!</p>
          </div>
        </body>
      </html>
    `;
  };

  const themeColor = settings?.theme_color || '#007bff';
  const allItems = [...cart, ...customItems];
  const finalTotal = getSubtotal() + customItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="cart-page">
      <header className="cart-header">
        <h1>Shopping Cart</h1>
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Menu
        </button>
      </header>

      <div className="cart-container">
        {allItems.length === 0 ? (
          <div className="empty-cart">
            <p>Your cart is empty</p>
            <button
              onClick={() => navigate('/')}
              className="shop-button"
              style={{ backgroundColor: themeColor }}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  {item.image && (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      className="cart-item-image"
                    />
                  )}
                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <p className="cart-item-price">₹{item.price}</p>
                    {item.stock_available <= 0 && (
                      <p className="out-of-stock">Out of Stock ❌</p>
                    )}
                  </div>
                  <div className="cart-item-controls">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="quantity-btn"
                    >
                      -
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="quantity-btn"
                      disabled={item.quantity >= item.stock_available}
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="remove-btn"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="cart-item-total">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}

              {customItems.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-info">
                    <h3>{item.name} (Custom)</h3>
                    <p className="cart-item-price">₹{item.price}</p>
                  </div>
                  <div className="cart-item-controls">
                    <button
                      onClick={() => handleUpdateCustomQuantity(item.id, item.quantity - 1)}
                      className="quantity-btn"
                    >
                      -
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateCustomQuantity(item.id, item.quantity + 1)}
                      className="quantity-btn"
                    >
                      +
                    </button>
                    <button
                      onClick={() => handleRemoveCustomItem(item.id)}
                      className="remove-btn"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="cart-item-total">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <button
                onClick={() => setShowCustomForm(!showCustomForm)}
                className="add-custom-button"
                style={{ backgroundColor: themeColor }}
              >
                {showCustomForm ? 'Cancel' : '+ Add Custom Item'}
              </button>

              {showCustomForm && (
                <div className="custom-item-form">
                  <input
                    type="text"
                    placeholder="Item name"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Price (₹0-₹150)"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    min="0"
                    max="150"
                    step="0.01"
                  />
                  <button
                    onClick={handleAddCustomItem}
                    className="add-button"
                    style={{ backgroundColor: themeColor }}
                  >
                    Add
                  </button>
                </div>
              )}

              <div className="summary-total">
                <div className="total-row">
                  <span>Total:</span>
                  <span className="total-amount">₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handlePrintBill}
                disabled={processing || allItems.length === 0}
                className="print-bill-button"
                style={{ backgroundColor: themeColor }}
              >
                {processing ? 'Processing...' : 'Print Bill'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;

