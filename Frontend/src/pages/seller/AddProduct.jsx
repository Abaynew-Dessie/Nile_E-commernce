import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { productService } from '../../services/productService';
import './AddProduct.css'; // External Stylesheet

export const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Default Category Fallback List
  const defaultCategories = [
    { id: 1, name: "Men's Collection" },
    { id: 2, name: "Female's Collection" },
    { id: 3, name: "Kid's Collection" },
  ];

  const [categories, setCategories] = useState(defaultCategories);
  const [error, setError] = useState('');
  const [previews, setPreviews] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    category_id: defaultCategories[0].id,
    price: '',
    discount_price: '',
    stock_quantity: '',
    description: '',
    status: 'active',
    images: [],
  });

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const cats = await productService.getCategories();
        if (cats && cats.length > 0) {
          setCategories(cats);
          setFormData((prev) => ({ ...prev, category_id: cats[0].id }));
        }
      } catch (err) {
        console.error('API categories fetch failed. Using fallback categories list.');
      }
    };
    loadCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData((prev) => ({ ...prev, images: files }));

    const filePreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews(filePreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.category_id) {
      setError('Please select a valid product category.');
      return;
    }

    if (formData.images.length === 0) {
      setError('Please upload at least one product photo.');
      return;
    }

    try {
      setLoading(true);
      const payload = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === 'images') {
          formData.images.forEach((file) => payload.append('images[]', file));
        } else {
          payload.append(key, formData[key] !== null ? formData[key] : '');
        }
      });

      await productService.createProduct(payload);
      navigate('/seller/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-container">
      <button onClick={() => navigate('/seller/products')} className="back-btn">
        <ArrowLeft size={18} /> Back to Products
      </button>

      <div className="add-product-card">
        <h1 className="add-product-title">Add New Cultural Product</h1>

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="product-form">
          {/* Title Input */}
          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Traditional Wollo Silk Handwoven Dress"
              value={formData.name}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          {/* Category & Status Row */}
          <div className="form-row-2">
            <div className="form-col-half">
              <label className="form-label">Category *</label>
              <select
                name="category_id"
                required
                value={formData.category_id}
                onChange={handleChange}
                className="form-select"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-col-half">
              <label className="form-label">Status *</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-select"
              >
                <option value="active">Active (Live)</option>
                <option value="draft">Draft</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
          </div>

          {/* Pricing & Stock Row */}
          <div className="form-row-3">
            <div className="form-col-third">
              <label className="form-label">Price (ETB) *</label>
              <input
                type="number"
                name="price"
                required
                min="0"
                placeholder="4500"
                value={formData.price}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div className="form-col-third">
              <label className="form-label">Discount Price (ETB)</label>
              <input
                type="number"
                name="discount_price"
                placeholder="Optional"
                value={formData.discount_price}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div className="form-col-third">
              <label className="form-label">Stock Quantity *</label>
              <input
                type="number"
                name="stock_quantity"
                required
                min="0"
                placeholder="10"
                value={formData.stock_quantity}
                onChange={handleChange}
                className="form-input"
              />
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              name="description"
              rows="4"
              required
              placeholder="Describe embroidery technique, fabric weight, and sizing details..."
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
            />
          </div>

          {/* Photo Upload */}
          <div className="form-group">
            <label className="form-label">Product Photos *</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="file-input"
            />

            {previews.length > 0 && (
              <div className="preview-grid">
                {previews.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt="Preview"
                    className="preview-img"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Publishing Product...' : 'Publish Product'}
          </button>
        </form>
      </div>
    </div>
  );
};