import React from 'react';

const MenuItem = ({ item, addToCart }) => {
  return (
    <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
      <h3>{item.name}</h3>
      <p>Rs {Number(item.price).toFixed(2)}</p>
      <p>Stock: {item.stock}</p>
      <button 
        onClick={() => addToCart(item)} 
        disabled={item.stock === 0}
      >
        {item.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
      </button>
    </div>
  );
};

export default MenuItem;