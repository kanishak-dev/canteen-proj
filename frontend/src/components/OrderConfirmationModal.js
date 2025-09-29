import React from 'react';
import OrderCountdown from './OrderCountdown';

const OrderConfirmationModal = ({ isOpen, onClose, orderId }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Order Confirmed!</h2>
        <p>Your Order ID is: <strong>{orderId}</strong></p>
        <p>Please complete payment or pickup within 15 minutes.</p>
        <OrderCountdown />
        <button onClick={onClose} style={{ marginTop: '1.5rem' }}>
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default OrderConfirmationModal;