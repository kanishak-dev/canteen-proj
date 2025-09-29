import React, { useState, useEffect } from 'react';

const OrderCountdown = () => {
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  useEffect(() => {
    if (timeLeft === 0) return;
    const intervalId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(intervalId);
  }, [timeLeft]);
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');
  return (
    <div>
      <h2>Time Remaining:</h2>
      <p className="countdown">{minutes}:{seconds}</p>
    </div>
  );
};

export default OrderCountdown;