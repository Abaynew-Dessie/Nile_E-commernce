import React, { useState, useEffect } from 'react';
import { Search, Eye, RefreshCw, X } from 'lucide-react';
import { orderService } from '../../services/orderService';
import './Orders.css';

export const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await orderService.getOrders({
        search,
        status: statusFilter,
      });
      setOrders(res.data || []);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await orderService.updateStatus(orderId, newStatus);
      await fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert('Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="ord-container">
      {/* Header */}
      <div className="ord-header">
        <h1 className="ord-title">Orders Management</h1>
        <p className="ord-subtitle">
          Track incoming customer orders, manage processing status, and review fulfillment records.
        </p>
      </div>

      {/* Control Bar */}
      <div className="ord-control-bar">
        {/* Search */}
        <div className="ord-search-wrapper">
          <Search size={18} color="#78716C" />
          <input
            type="text"
            placeholder="Search by Order ID or Customer Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ord-search-input"
          />
        </div>

        {/* Filter Pills */}
        <div className="ord-filter-pills">
          {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`ord-pill-btn ${statusFilter === status ? 'active' : ''}`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="ord-loading">Loading order records...</div>
      ) : orders.length === 0 ? (
        <div className="ord-empty">No orders found matching your criteria.</div>
      ) : (
        <div className="ord-table-card">
          <table className="ord-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total Price</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="ord-id">#{order.id}</td>
                  <td>{order.user?.full_name || 'Guest'}</td>
                  <td className="ord-date">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="ord-total">{order.total_price} ETB</td>
                  <td>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`ord-status-select status-${order.status}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="ord-view-btn"
                    >
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="ord-modal-overlay">
          <div className="ord-modal-card">
            <div className="ord-modal-header">
              <h2>Order Details #{selectedOrder.id}</h2>
              <button className="ord-modal-close" onClick={() => setSelectedOrder(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="ord-modal-body">
              <div className="ord-info-row">
                <p><strong>Customer:</strong> {selectedOrder.user?.full_name}</p>
                <p><strong>Email:</strong> {selectedOrder.user?.email}</p>
                <p><strong>Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                <p>
                  <strong>Current Status:</strong>{' '}
                  <span className={`ord-badge status-${selectedOrder.status}`}>
                    {selectedOrder.status.toUpperCase()}
                  </span>
                </p>
              </div>

              <h3>Ordered Items</h3>
              <div className="ord-items-list">
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="ord-item-row">
                    <div>
                      <p className="ord-item-name">{item.product?.name || 'Product'}</p>
                      <p className="ord-item-sub">Qty: {item.quantity} x {item.price} ETB</p>
                    </div>
                    <p className="ord-item-total">{item.quantity * item.price} ETB</p>
                  </div>
                ))}
              </div>

              <div className="ord-modal-summary">
                <span>Total Amount:</span>
                <strong>{selectedOrder.total_price} ETB</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};