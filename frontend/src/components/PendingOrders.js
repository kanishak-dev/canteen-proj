import React from 'react';
import OrderTimer from './OrderTimer';

const PendingOrders = ({ orders, onExpire }) => {
  if (orders.length === 0) {
    return null;
  }
  return (
    <div className="pending-orders-section">
      <h3>Pending Orders</h3>
      <div className="pending-orders-list">
        {orders.map(order => (
          <OrderTimer key={order.id} order={order} onExpire={onExpire} />
        ))}
      </div>
    </div>
  );
};

export default PendingOrders;