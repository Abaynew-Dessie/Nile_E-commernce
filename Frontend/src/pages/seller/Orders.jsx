import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Search, X } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { formatDate, formatETB } from '../../utils/format';
import './Orders.css';

export const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await orderService.getOrders({ search, status: statusFilter, page });
      setOrders(res.data || []);
      setTotalPages(res.last_page || 1);
    } catch {
      setOrders([]);
      setError('Orders could not be loaded. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, page]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await orderService.updateStatus(orderId, newStatus);
      await fetchOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
    } catch {
      setError('The order status could not be updated.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="ord-container">
      <div className="ord-header">
        <h1 className="ord-title">Orders Management</h1>
        <p className="ord-subtitle">
          Track incoming customer orders, manage processing status, and review fulfillment records.
        </p>
      </div>

      <div className="ord-control-bar">
        <div className="ord-search-wrapper">
          <Search size={18} color="#78716C" />
          <input
            type="text"
            placeholder="Search by order number or customer name..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="ord-search-input"
          />
        </div>

        <div className="ord-filter-pills">
          {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`ord-pill-btn ${statusFilter === status ? 'active' : ''}`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="ord-error">{error}</div>}

      {loading ? (
        <div className="ord-loading">Loading order records...</div>
      ) : orders.length === 0 ? (
        <div className="ord-empty">No orders found matching your criteria.</div>
      ) : (
        <div className="ord-table-card">
          <table className="ord-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="ord-id">#{order.order_number || order.id}</td>
                  <td>{order.buyer?.full_name || 'Customer'}</td>
                  <td className="ord-date">{formatDate(order.created_at)}</td>
                  <td className="ord-total">{formatETB(order.total_amount)}</td>
                  <td>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(event) => handleStatusChange(order.id, event.target.value)}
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
                    <button type="button" onClick={() => setSelectedOrder(order)} className="ord-view-btn">
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="ord-pagination">
          <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
            <ChevronLeft size={15} /> Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>
            Next <ChevronRight size={15} />
          </button>
        </div>
      )}

      {selectedOrder && (
        <div className="ord-modal-overlay">
          <div className="ord-modal-card">
            <div className="ord-modal-header">
              <h2>Order #{selectedOrder.order_number || selectedOrder.id}</h2>
              <button type="button" className="ord-modal-close" onClick={() => setSelectedOrder(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="ord-modal-body">
              <div className="ord-info-row">
                <p><strong>Customer:</strong> {selectedOrder.buyer?.full_name || 'Customer'}</p>
                <p><strong>Email:</strong> {selectedOrder.buyer?.email || '—'}</p>
                <p><strong>Phone:</strong> {selectedOrder.phone_number || '—'}</p>
                <p><strong>Address:</strong> {selectedOrder.shipping_address || '—'}</p>
                <p><strong>Date:</strong> {formatDate(selectedOrder.created_at)}</p>
                <p>
                  <strong>Status:</strong>{' '}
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
                      <p className="ord-item-sub">
                        Qty: {item.quantity} × {formatETB(item.unit_price)}
                      </p>
                    </div>
                    <p className="ord-item-total">{formatETB(item.subtotal)}</p>
                  </div>
                ))}
              </div>

              <div className="ord-modal-summary">
                <span>Total Amount:</span>
                <strong>{formatETB(selectedOrder.total_amount)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
