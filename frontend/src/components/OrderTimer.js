import React, { useState, useEffect, useCallback } from 'react';
import { differenceInSeconds } from 'date-fns';

const OrderTimer = ({ order, onExpire }) => {
  const calculateTimeLeft = useCallback(() => {
    const secondsSinceCreation = differenceInSeconds(new Date(), order.createdAt);
    return Math.max(0, 900 - secondsSinceCreation); // 900 seconds = 15 minutes
  }, [order.createdAt]);

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    if (timeLeft === 0) {
      onExpire(order.id);
    }
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, order.id, onExpire, calculateTimeLeft]);

  if (timeLeft === 0) {
    return null; 
  }

  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="order-timer">
      <span>Order #{order.id}</span>
      <strong>{minutes}:{seconds}</strong>
    </div>
  );
};

export default OrderTimer;