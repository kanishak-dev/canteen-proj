import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import MenuItem from '../components/MenuItem';
import PendingOrders from '../components/PendingOrders';
import socket from '../socket';

const API_URL = process.env.REACT_APP_API_URL;

const MenuPage = () => {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [pendingOrders, setPendingOrders] = useState(() => {
    const savedOrders = localStorage.getItem('pendingOrders');
    if (savedOrders) {
      return JSON.parse(savedOrders).map(order => ({ ...order, createdAt: new Date(order.createdAt) }));
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('pendingOrders', JSON.stringify(pendingOrders));
  }, [pendingOrders]);

  const fetchMenu = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/api/menu`);
      setMenuItems(response.data);
    } catch (err) {
      setError('Failed to load menu.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
    const handleStockUpdate = () => fetchMenu();
    const handleOrderCompleted = ({ orderId }) => {
      if (pendingOrders.find(o => o.id === orderId)) {
        alert(`Order #${orderId} has been collected successfully!`);
        setPendingOrders(prev => prev.filter(o => o.id !== orderId));
      }
    };
    const handleOrderCancelled = ({ orderId }) => {
      if (pendingOrders.find(o => o.id === orderId)) {
        alert(`Order #${orderId} was cancelled.`);
        setPendingOrders(prev => prev.filter(o => o.id !== orderId));
      }
    };
    socket.on('stockUpdated', handleStockUpdate);
    socket.on('orderCompleted', handleOrderCompleted);
    socket.on('orderCancelled', handleOrderCancelled);
    return () => {
      socket.off('stockUpdated', handleStockUpdate);
      socket.off('orderCompleted', handleOrderCompleted);
      socket.off('orderCancelled', handleOrderCancelled);
    };
  }, [fetchMenu, pendingOrders]);

  const handleOrderExpired = useCallback((orderId) => {
    setPendingOrders(prev => prev.filter(order => order.id !== orderId));
    fetchMenu();
  }, [fetchMenu]);

  const placeOrder = async () => {
    if (!clientName || !clientPhone) {
      setError('Please enter your name and phone number.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/orders`, { 
        cart, 
        machineId: window.location.port,
        clientName,
        clientPhone
      });
      const { orderId } = response.data;
      setCart([]);
      setClientName('');
      setClientPhone('');
      const newOrder = { id: orderId, createdAt: new Date() };
      setPendingOrders(prev => [...prev, newOrder]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };
  
  const addToCart = (item) => {setCart((prevCart) => {const existingItem = prevCart.find((cartItem) => cartItem.menuItemId === item.id); if (existingItem) {return prevCart.map((cartItem) => cartItem.menuItemId === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem);} return [...prevCart, { menuItemId: item.id, name: item.name, quantity: 1 }];});};
  const increaseQuantity = (menuItemId) => {setCart(c => c.map(i => i.menuItemId === menuItemId ? { ...i, quantity: i.quantity + 1 } : i));};
  const decreaseQuantity = (menuItemId) => {setCart(c => {const item = c.find(i => i.menuItemId === menuItemId); if (item?.quantity === 1) return c.filter(i => i.menuItemId !== menuItemId); return c.map(i => i.menuItemId === menuItemId ? { ...i, quantity: i.quantity - 1 } : i);});};
  if (loading && menuItems.length === 0) return <p>Loading menu...</p>;

  return (
    <div className="container">
      <div className="menu-section">
        <h1>Canteen Menu</h1>
        <div className="menu-grid">
          {menuItems.map((item) => (<MenuItem key={item.id} item={item} addToCart={addToCart} />))}
        </div>
      </div>
      <div className="cart-section">
        <h2>Your Cart</h2>
        {cart.length === 0 ? (<p>Your cart is empty.</p>) : (<>
            <ul className="cart-list">
              {cart.map((item) => (<li key={item.menuItemId} className="cart-item"><span>{item.name}</span><div className="cart-item-controls"><button onClick={() => decreaseQuantity(item.menuItemId)}>-</button><span>{item.quantity}</span><button onClick={() => increaseQuantity(item.menuItemId)}>+</button></div></li>))}
            </ul>
            <div className="client-details">
              <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Your Name" required />
              <input type="tel" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="Your Phone Number" required />
            </div>
            <button onClick={placeOrder} disabled={loading}>{loading ? 'Placing Order...' : 'Place Order'}</button>
            {error && <p className="error">{error}</p>}
          </>)}
        <PendingOrders orders={pendingOrders} onExpire={handleOrderExpired} />
      </div>
    </div>
  );
};

export default MenuPage;