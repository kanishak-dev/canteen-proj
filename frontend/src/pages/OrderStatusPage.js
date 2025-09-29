import React from 'react';
import { useParams } from 'react-router-dom';
import OrderCountdown from '../components/OrderCountdown';

const OrderStatusPage = () => {
  const { orderId } = useParams();
  return (
    <div style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <h1>Order Confirmation</h1>
      <p>Your Order ID: <strong>{orderId}</strong></p>
      <p>Thank you for your order!</p>
      <OrderCountdown />
    </div>
  );
};

export default OrderStatusPage;