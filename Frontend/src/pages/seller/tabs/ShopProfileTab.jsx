import React, { useEffect, useContext, useState } from 'react';
import { Camera, Globe, MapPin, Phone, RefreshCw, Save } from 'lucide-react';
import { shopService } from '../../../services/shopService';
import { AuthContext } from '../../../context/AuthContext';

export const ShopProfileTab = () => {
  const { user, updateUser } = useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [shop, setShop] = useState({
    name: '',
    phone: '',
    location: '',
    description: '',
    facebook: '',
    instagram: '',
    telegram: '',
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await shopService.getProfile();
        if (!data) return;

        let social = data.social_links;
        if (typeof social === 'string') {
          try {
            social = JSON.parse(social);
          } catch {
            social = {};
          }
        }
        social = social || {};

        setShop({
          name: data.name || '',
          phone: data.phone || '',
          location: data.location || '',
          description: data.description || '',
          facebook: social.facebook || '',
          instagram: social.instagram || '',
          telegram: social.telegram || '',
        });

        if (data.logo_url) setLogoPreview(data.logo_url);
        if (data.banner_url) setBannerPreview(data.banner_url);
      } catch {
        setMessage('Shop profile could not be loaded.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setShop((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleBannerChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('name', shop.name || '');
      formData.append('phone', shop.phone || '');
      formData.append('location', shop.location || '');
      if (shop.description) formData.append('description', shop.description);
      if (shop.facebook) formData.append('facebook', shop.facebook);
      if (shop.instagram) formData.append('instagram', shop.instagram);
      if (shop.telegram) formData.append('telegram', shop.telegram);
      if (logoFile) formData.append('logo', logoFile);
      if (bannerFile) formData.append('banner', bannerFile);

      const response = await shopService.updateProfile(formData);
      const updatedLogoUrl = response?.logo_url || logoPreview;

      if (response?.banner_url) setBannerPreview(response.banner_url);

      updateUser({
        full_name: shop.name,
        avatar_url: updatedLogoUrl,
        shop: {
          ...user?.shop,
          name: shop.name,
          logo_url: updatedLogoUrl,
        },
      });

      setMessage('Shop profile updated successfully.');
    } catch {
      setMessage('Shop profile could not be updated.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="shp-loading">Loading shop profile...</div>;

  return (
    <div className="shp-container">
      {message && <div className="shp-alert">{message}</div>}

      <form onSubmit={handleSubmit} className="shp-form">
        <div
          className="shp-banner-card"
          style={{ backgroundImage: bannerPreview ? `url(${bannerPreview})` : 'none' }}
        >
          <label className="shp-banner-upload">
            <Camera size={18} />
            <span>Change Banner</span>
            <input type="file" accept="image/*" onChange={handleBannerChange} hidden />
          </label>

          <div className="shp-logo-wrapper">
            <div
              className="shp-logo-circle"
              style={{ backgroundImage: logoPreview ? `url(${logoPreview})` : 'none' }}
            >
              {!logoPreview && (
                <span className="shp-logo-placeholder">
                  {shop.name ? shop.name.charAt(0).toUpperCase() : 'S'}
                </span>
              )}
              <label className="shp-logo-overlay">
                <Camera size={14} />
                <input type="file" accept="image/*" onChange={handleLogoChange} hidden />
              </label>
            </div>
          </div>
        </div>

        <div className="shp-grid">
          <div className="shp-card">
            <h3>Business Identity</h3>

            <div className="shp-field">
              <label>Shop Name</label>
              <input type="text" name="name" value={shop.name} onChange={handleInputChange} required className="shp-input" />
            </div>

            <div className="shp-field">
              <label><Phone size={14} /> Phone Number</label>
              <input type="text" name="phone" value={shop.phone} onChange={handleInputChange} className="shp-input" />
            </div>

            <div className="shp-field">
              <label><MapPin size={14} /> Location / Address</label>
              <input type="text" name="location" value={shop.location} onChange={handleInputChange} className="shp-input" />
            </div>

            <div className="shp-field">
              <label>Description (Optional)</label>
              <textarea name="description" rows="4" value={shop.description} onChange={handleInputChange} className="shp-textarea" />
            </div>
          </div>

          <div className="shp-card">
            <h3><Globe size={16} /> Social Media Links (Optional)</h3>

            <div className="shp-field">
              <label>Facebook Page</label>
              <input type="text" name="facebook" value={shop.facebook} onChange={handleInputChange} className="shp-input" />
            </div>

            <div className="shp-field">
              <label>Instagram Handle</label>
              <input type="text" name="instagram" value={shop.instagram} onChange={handleInputChange} className="shp-input" />
            </div>

            <div className="shp-field">
              <label>Telegram Channel</label>
              <input type="text" name="telegram" value={shop.telegram} onChange={handleInputChange} className="shp-input" />
            </div>
          </div>
        </div>

        <div className="shp-actions">
          <button type="submit" disabled={saving} className="shp-save-btn">
            {saving ? <RefreshCw size={16} className="spin" /> : <Save size={16} />}
            <span>Save Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
};
