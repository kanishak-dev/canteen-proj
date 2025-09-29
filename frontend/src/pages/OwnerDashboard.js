import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import OrderTimer from '../components/OrderTimer';
import socket from '../socket';

const OwnerDashboard = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ name: '', price: '', stock: '' });
  const [editingId, setEditingId] = useState(null);
  const token = localStorage.getItem('token');
  
  const config = React.useMemo(() => ({ headers: { 'Authorization': `Bearer ${token}` } }), [token]);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/orders-admin`, config);
      const formattedOrders = res.data.map(order => ({ ...order, createdAt: new Date(order.createdAt) }));
      setOrders(formattedOrders);
    } catch (error) { console.error("Failed to fetch orders", error); }
  }, [config]);

  const fetchMenuItems = useCallback(async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/menu`);
      setMenuItems(res.data);
    } catch (err) { console.error("Failed to fetch menu items", err); }
  }, []);

  useEffect(() => {
    fetchMenuItems();
    fetchOrders();
    const handleUpdate = () => {
      fetchOrders();
      fetchMenuItems();
    };
    socket.on('stockUpdated', handleUpdate);
    socket.on('orderCompleted', handleUpdate);
    socket.on('orderCancelled', handleUpdate);
    return () => {
      socket.off('stockUpdated', handleUpdate);
      socket.off('orderCompleted', handleUpdate);
      socket.off('orderCancelled', handleUpdate);
    };
  }, [fetchMenuItems, fetchOrders]);

  const handleMarkAsComplete = async (orderId) => { await axios.put(`${process.env.REACT_APP_API_URL}/api/orders-admin/${orderId}/complete`, {}, config); };
  const handleCancelOrder = async (orderId) => { await axios.put(`${process.env.REACT_APP_API_URL}/api/orders-admin/${orderId}/cancel`, {}, config); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => { e.preventDefault(); if (editingId) { await axios.put(`${process.env.REACT_APP_API_URL}/api/menu-admin/${editingId}`, form, config); } else { await axios.post(`${process.env.REACT_APP_API_URL}/api/menu-admin`, form, config); } setForm({ name: '', price: '', stock: '' }); setEditingId(null); };
  const handleEdit = (item) => { setEditingId(item.id); setForm({ name: item.name, price: Number(item.price), stock: item.stock }); };
  const handleDelete = async (id) => { if (window.confirm('Are you sure?')) { await axios.delete(`${process.env.REACT_APP_API_URL}/api/menu-admin/${id}`, config); } };

  return (
    <div style={{ padding: '2rem', display: 'flex', gap: '2rem' }}>
      <div style={{ flex: 1 }}>
        <h1>Owner Dashboard</h1>
        <h2>{editingId ? 'Edit Menu Item' : 'Add New Menu Item'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '400px' }}>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Item Name" required />
          <input name="price" value={form.price} onChange={handleChange} placeholder="Price" type="number" step="0.01" required />
          <input name="stock" value={form.stock} onChange={handleChange} placeholder="Stock" type="number" required />
          <div><button type="submit">{editingId ? 'Update Item' : 'Add Item'}</button>{editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', price: '', stock: '' }); }}>Cancel</button>}</div>
        </form>
        <h2 style={{ marginTop: '2rem' }}>Menu Management</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: '#f2f2f2' }}><th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Name</th><th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Price</th><th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Stock</th><th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Actions</th></tr></thead>
          <tbody>{menuItems.map(item => (<tr key={item.id}><td style={{ padding: '8px', border: '1px solid #ddd' }}>{item.name}</td><td style={{ padding: '8px', border: '1px solid #ddd' }}>Rs {Number(item.price).toFixed(2)}</td><td style={{ padding: '8px', border: '1px solid #ddd' }}>{item.stock}</td><td style={{ padding: '8px', border: '1px solid #ddd' }}><button onClick={() => handleEdit(item)} style={{ marginRight: '5px' }}>Edit</button><button onClick={() => handleDelete(item.id)}>Delete</button></td></tr>))}</tbody>
        </table>
      </div>
      <div style={{ flex: 1, borderLeft: '1px solid #ddd', paddingLeft: '2rem' }}>
        <h2>Order Management</h2>
        {orders.map(order => (
          <div key={order.id} style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '1rem', marginBottom: '1rem' }}>
            <h4>Order #{order.id} - <span style={{ color: order.status === 'PENDING' ? 'orange' : order.status === 'COMPLETED' ? 'green' : 'red' }}>{order.status}</span></h4>
            {order.machineId && <p style={{ margin: '0 0 5px 0', fontSize: '0.9em', color: '#555' }}>From Port: {order.machineId}</p>}
            {order.clientName && <p style={{ margin: '5px 0', fontSize: '0.9em' }}><strong>Client:</strong> {order.clientName}</p>}
            {order.clientPhone && <p style={{ margin: '5px 0', fontSize: '0.9em' }}><strong>Phone:</strong> {order.clientPhone}</p>}
            <ul style={{ paddingLeft: '20px' }}>{order.items.map((item, index) => <li key={index}>{item.name} x {item.quantity}</li>)}</ul>
            {order.status === 'PENDING' && (
              <>
                <OrderTimer order={order} onExpire={() => fetchOrders()} />
                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleMarkAsComplete(order.id)}>Completed</button>
                  <button onClick={() => handleCancelOrder(order.id)} style={{ background: '#dc3545' }}>Not Completed</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OwnerDashboard;