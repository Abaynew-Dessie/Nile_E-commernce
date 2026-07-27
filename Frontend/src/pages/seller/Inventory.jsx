import React, { useState, useEffect } from 'react';
import { Search, AlertTriangle, Plus, Minus, Save, RefreshCw } from 'lucide-react';
import { inventoryService } from '../../services/inventoryService';
import './Inventory.css';

export const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await inventoryService.getInventory({
        search,
        low_stock: filterLowStock,
      });
      setItems(res.data || []);
    } catch (err) {
      console.error('Failed to load inventory', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [search, filterLowStock]);

  const handleStockChange = (id, delta) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(0, item.stock_quantity + delta);
          return { ...item, stock_quantity: newQty, _modified: true };
        }
        return item;
      })
    );
  };

  const handleManualInput = (id, value) => {
    const parsed = parseInt(value, 10);
    const newQty = isNaN(parsed) ? 0 : Math.max(0, parsed);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, stock_quantity: newQty, _modified: true } : item
      )
    );
  };

  const saveStock = async (item) => {
    try {
      setUpdatingId(item.id);
      await inventoryService.updateQuantity(item.id, {
        stock_quantity: item.stock_quantity,
        reason: 'manual_dashboard_update',
      });
      
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, _modified: false } : i))
      );
    } catch (err) {
      alert('Failed to save stock update.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="inv-container">
      
      {/* Header */}
      <div className="inv-header">
        <h1 className="inv-title">Inventory & Stock Control</h1>
        <p className="inv-subtitle">
          Adjust product availability, monitor critical stock levels, and log updates.
        </p>
      </div>

      {/* Control Bar */}
      <div className="inv-control-bar">
        
        {/* Search */}
        <div className="inv-search-wrapper">
          <Search size={18} color="#78716C" />
          <input
            type="text"
            placeholder="Search stock item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="inv-search-input"
          />
        </div>

        {/* Low Stock Toggle Button */}
        <button
          onClick={() => setFilterLowStock(!filterLowStock)}
          className={`inv-filter-btn ${filterLowStock ? 'active' : ''}`}
        >
          <AlertTriangle size={16} color={filterLowStock ? '#DC2626' : '#78716C'} />
          {filterLowStock ? 'Showing Low Stock (< 5)' : 'Filter Low Stock'}
        </button>
      </div>

      {/* Inventory Table */}
      {loading ? (
        <div className="inv-loading">Loading stock details...</div>
      ) : items.length === 0 ? (
        <div className="inv-empty">
          No inventory items matched your filter.
        </div>
      ) : (
        <div className="inv-table-card">
          <table className="inv-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Current Stock</th>
                <th>Stock Status</th>
                <th className="text-center">Quick Quantity Adjust</th>
                <th className="text-right">Save</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="inv-product-name">
                    {item.name}
                  </td>
                  <td className="inv-stock-qty">
                    {item.stock_quantity} units
                  </td>
                  <td>
                    {item.stock_quantity === 0 ? (
                      <span className="inv-badge inv-badge-out">
                        Out of Stock
                      </span>
                    ) : item.stock_quantity <= 5 ? (
                      <span className="inv-badge inv-badge-low">
                        Low Stock Alert
                      </span>
                    ) : (
                      <span className="inv-badge inv-badge-in">
                        In Stock
                      </span>
                    )}
                  </td>
                  
                  {/* Quick Adjust Buttons */}
                  <td>
                    <div className="inv-adjust-controls">
                      <button
                        onClick={() => handleStockChange(item.id, -1)}
                        className="inv-adjust-btn"
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        value={item.stock_quantity}
                        onChange={(e) => handleManualInput(item.id, e.target.value)}
                        className="inv-adjust-input"
                      />
                      <button
                        onClick={() => handleStockChange(item.id, 1)}
                        className="inv-adjust-btn"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </td>

                  {/* Save Action */}
                  <td className="text-right">
                    <button
                      onClick={() => saveStock(item)}
                      disabled={!item._modified || updatingId === item.id}
                      className={`inv-save-btn ${item._modified ? 'modified' : ''}`}
                    >
                      {updatingId === item.id ? <RefreshCw size={14} className="spin" /> : <Save size={14} />}
                      Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};