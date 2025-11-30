import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { getImageUrl } from '../utils/config';
import './AdminSettings.css';

const AdminSettings = () => {
  const { settings, updateSettings, loading } = useSettings();
  const [formData, setFormData] = useState({
    font_family: 'Arial',
    font_size: 16,
    theme_color: '#007bff',
    background_color: '#ffffff',
    button_color: '#007bff',
    logo: null,
    logo_shape: 'circle',
    logo_position: 'left',
    upi_id: '',
    qr_code_image: null
  });
  const [previewSettings, setPreviewSettings] = useState({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (settings) {
      setFormData({
        font_family: settings.font_family || 'Arial',
        font_size: settings.font_size || 16,
        theme_color: settings.theme_color || '#007bff',
        background_color: settings.background_color || '#ffffff',
        button_color: settings.button_color || '#007bff',
        logo: null,
        logo_shape: settings.logo_shape || 'circle',
        logo_position: settings.logo_position || 'left',
        upi_id: settings.upi_id || '',
        qr_code_image: null
      });
      setPreviewSettings(settings);
    }
  }, [settings]);

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === 'logo' && files && files[0]) {
      setFormData({ ...formData, logo: files[0] });
    } else {
      const newFormData = { ...formData, [name]: value };
      setFormData(newFormData);
      setPreviewSettings({ ...previewSettings, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    
    const result = await updateSettings(formData);
    
    if (result.success) {
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } else {
      setMessage(result.error || 'Failed to save settings');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="admin-settings">
      <header className="page-header">
        <h1>Settings</h1>
        <Link to="/admin/dashboard" className="back-link">← Back to Dashboard</Link>
      </header>

      <div className="settings-container">
        <div className="settings-content">
          <form onSubmit={handleSubmit} className="settings-form">
            <h2>Theme Settings</h2>
            
            <div className="form-group">
              <label>Font Family</label>
              <input
                type="text"
                name="font_family"
                value={formData.font_family}
                onChange={handleInputChange}
                placeholder="e.g., Arial, Roboto, sans-serif"
              />
            </div>

            <div className="form-group">
              <label>Font Size</label>
              <input
                type="number"
                name="font_size"
                value={formData.font_size}
                onChange={handleInputChange}
                min="10"
                max="24"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Theme Color (HEX)</label>
                <input
                  type="color"
                  name="theme_color"
                  value={formData.theme_color}
                  onChange={handleInputChange}
                />
                <input
                  type="text"
                  value={formData.theme_color}
                  onChange={(e) => handleInputChange({ target: { name: 'theme_color', value: e.target.value } })}
                  placeholder="#007bff"
                />
              </div>
              <div className="form-group">
                <label>Background Color (HEX)</label>
                <input
                  type="color"
                  name="background_color"
                  value={formData.background_color}
                  onChange={handleInputChange}
                />
                <input
                  type="text"
                  value={formData.background_color}
                  onChange={(e) => handleInputChange({ target: { name: 'background_color', value: e.target.value } })}
                  placeholder="#ffffff"
                />
              </div>
              <div className="form-group">
                <label>Button Color (HEX)</label>
                <input
                  type="color"
                  name="button_color"
                  value={formData.button_color}
                  onChange={handleInputChange}
                />
                <input
                  type="text"
                  value={formData.button_color}
                  onChange={(e) => handleInputChange({ target: { name: 'button_color', value: e.target.value } })}
                  placeholder="#007bff"
                />
              </div>
            </div>

            <h2>Logo Settings</h2>
            
            <div className="form-group">
              <label>Logo Image</label>
              <input
                type="file"
                name="logo"
                accept="image/*"
                onChange={handleInputChange}
              />
              {settings?.logo && (
                <img
                  src={getImageUrl(settings.logo)}
                  alt="Current logo"
                  className="current-logo"
                />
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Logo Shape</label>
                <select
                  name="logo_shape"
                  value={formData.logo_shape}
                  onChange={handleInputChange}
                >
                  <option value="circle">Circle</option>
                  <option value="square">Square</option>
                </select>
              </div>
              <div className="form-group">
                <label>Logo Position</label>
                <select
                  name="logo_position"
                  value={formData.logo_position}
                  onChange={handleInputChange}
                >
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>

            <h2>Payment Settings</h2>
            
            <div className="form-group">
              <label>UPI ID</label>
              <input
                type="text"
                name="upi_id"
                value={formData.upi_id}
                onChange={handleInputChange}
                placeholder="e.g., yourname@paytm"
              />
              <small>QR code will be automatically generated when you save</small>
            </div>

            {settings?.qr_code_image && (
              <div className="form-group">
                <label>Generated QR Code</label>
                <img
                  src={getImageUrl(settings.qr_code_image)}
                  alt="QR Code"
                  className="qr-code"
                />
              </div>
            )}

            {message && (
              <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}

            <button type="submit" className="save-button" style={{ backgroundColor: formData.theme_color }}>
              Save Settings
            </button>
          </form>

          <div className="preview-panel">
            <h2>Live Preview</h2>
            <div
              className="preview-box"
              style={{
                fontFamily: previewSettings.font_family || formData.font_family,
                fontSize: `${previewSettings.font_size || formData.font_size}px`,
                backgroundColor: previewSettings.background_color || formData.background_color,
                color: '#333'
              }}
            >
              {previewSettings.logo && (
                <img
                  src={getImageUrl(previewSettings.logo)}
                  alt="Logo preview"
                  className={`preview-logo ${previewSettings.logo_shape || formData.logo_shape}`}
                  style={{ float: previewSettings.logo_position || formData.logo_position }}
                />
              )}
              <h3 style={{ color: previewSettings.theme_color || formData.theme_color }}>
                Restaurant Name
              </h3>
              <p>This is a preview of how your theme will look.</p>
              <button
                style={{
                  backgroundColor: previewSettings.button_color || formData.button_color,
                  color: 'white',
                  padding: '10px 20px',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Sample Button
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;

