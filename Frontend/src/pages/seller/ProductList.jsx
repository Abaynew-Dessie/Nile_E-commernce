import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ChevronLeft, ChevronRight, Layers, Plus, Search, Trash2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { storageUrl } from '../../services/api';

export const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await productService.getProducts({ search, page });
      setProducts(res.data || []);
      setTotalPages(res.last_page || 1);
    } catch {
      setProducts([]);
      setError('Products could not be loaded. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this cultural product?')) return;
    try {
      await productService.deleteProduct(id);
      fetchProducts();
    } catch {
      setError('The product could not be deleted.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', margin: 0, color: '#1C1917' }}>My Cultural Catalog</h1>
          <p style={{ margin: '0.25rem 0 0 0', color: '#78716C', fontSize: '0.9rem' }}>
            Manage Bahir Dar cloth, stock availability, and pricing.
          </p>
        </div>
        <Link
          to="/seller/products/new"
          style={{
            backgroundColor: '#C59A3F',
            color: '#FFFFFF',
            padding: '0.75rem 1.25rem',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: '600',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Plus size={18} /> Add New Product
        </Link>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', padding: '1rem', borderRadius: '12px', border: '1px solid #E7E5E4' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#FAF7F2', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #E7E5E4' }}>
          <Search size={18} color="#78716C" />
          <input
            type="text"
            placeholder="Search by product title..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem' }}
          />
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.9rem 1rem', borderRadius: '8px', background: '#FEE2E2', color: '#991B1B', fontSize: '0.85rem' }}>
          <AlertCircle size={17} /> {error}
        </div>
      )}

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#78716C' }}>Loading inventory...</div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E5E4' }}>
          <Layers size={48} color="#C59A3F" style={{ marginBottom: '1rem' }} />
          <h3 style={{ margin: 0, color: '#1C1917' }}>No cultural products found</h3>
          <p style={{ color: '#78716C', margin: '0.5rem 0 1.5rem 0' }}>Start populating your storefront with traditional items.</p>
          <Link to="/seller/products/new" style={{ backgroundColor: '#C59A3F', color: '#FFF', padding: '0.6rem 1.2rem', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
            Add Product Now
          </Link>
        </div>
      ) : (
        <>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E5E4', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E7E5E4', color: '#78716C', backgroundColor: '#FAF7F2' }}>
                  <th style={{ padding: '1rem' }}>Item</th>
                  <th style={{ padding: '1rem' }}>Category</th>
                  <th style={{ padding: '1rem' }}>Price</th>
                  <th style={{ padding: '1rem' }}>Stock</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #FAF7F2' }}>
                    <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '8px', backgroundColor: '#FAF7F2', overflow: 'hidden', border: '1px solid #E7E5E4' }}>
                        {item.images?.length ? (
                          <img src={storageUrl(item.images[0].image_path)} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#C59A3F' }}>☆</div>
                        )}
                      </div>
                      <span style={{ fontWeight: '600', color: '#1C1917' }}>{item.name}</span>
                    </td>
                    <td style={{ padding: '1rem', color: '#78716C' }}>{item.category?.name || 'Uncategorized'}</td>
                    <td style={{ padding: '1rem', fontWeight: '600' }}>{Number(item.price).toLocaleString()} ETB</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ color: item.stock_quantity <= 5 ? '#DC2626' : '#1C1917', fontWeight: item.stock_quantity <= 5 ? 'bold' : 'normal' }}>
                        {item.stock_quantity} units
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span
                        style={{
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          fontWeight: '600',
                          backgroundColor: item.status === 'active' ? '#D1FAE5' : '#FEF3C7',
                          color: item.status === 'active' ? '#065F46' : '#92400E',
                          textTransform: 'capitalize',
                        }}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button type="button" onClick={() => handleDelete(item.id)} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}>
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', color: '#78716C', fontSize: '0.85rem' }}>
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                <ChevronLeft size={15} /> Previous
              </button>
              <span>Page {page} of {totalPages}</span>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>
                Next <ChevronRight size={15} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
