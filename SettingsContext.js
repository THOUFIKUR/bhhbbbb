import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const SettingsContext = createContext();

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      // Set default settings if fetch fails
      setSettings({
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
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      const formData = new FormData();
      
      Object.keys(newSettings).forEach(key => {
        if (key === 'logo' && newSettings[key] instanceof File) {
          formData.append('logo', newSettings[key]);
        } else if (key !== 'logo' && key !== 'qr_code_image') {
          formData.append(key, newSettings[key]);
        }
      });

      await axios.put('/api/settings', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      await fetchSettings();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update settings'
      };
    }
  };

  const value = {
    settings,
    loading,
    updateSettings,
    refreshSettings: fetchSettings
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

