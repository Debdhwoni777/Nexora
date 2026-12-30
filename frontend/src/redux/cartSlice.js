
import { createSlice } from '@reduxjs/toolkit';

// Safely load cart from localStorage
const loadCart = () => {
  try {
    const savedCart = localStorage.getItem('cartItems');
    return savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error('Failed to load cart:', error);
    return [];
  }
};

// Save cart to localStorage
const saveCart = (cartItems) => {
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
};

// Get available product stock
const getStock = (item) => {
  return Math.max(
    0,
    Number(item.stock ?? item.countInStock ?? 0)
  );
};

const initialState = {
  cartItems: loadCart(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,

  reducers: {
    // Add product or update its quantity
    addToCart: (state, action) => {
      const item = action.payload;

      const productId = item.productId || item._id;

      if (!productId) return;

      const stock = getStock(item);

      // Product is out of stock
      if (stock <= 0) return;

      const existingItem = state.cartItems.find(
        (product) => product.productId === productId
      );

      if (existingItem) {
        const requestedQty = Number(item.qty) || 1;

        existingItem.qty = Math.min(
          Math.max(1, requestedQty),
          stock
        );

        // Keep the latest stock value
        existingItem.stock = stock;
      } else {
        const requestedQty = Number(item.qty) || 1;

        state.cartItems.push({
          ...item,
          productId,
          qty: Math.min(Math.max(1, requestedQty), stock),
          stock,
        });
      }

      saveCart(state.cartItems);
    },

    // Update quantity directly
    updateCartQuantity: (state, action) => {
      const { productId, qty } = action.payload;

      const item = state.cartItems.find(
        (product) => product.productId === productId
      );

      if (!item) return;

      const stock = getStock(item);

      if (stock <= 0) {
        state.cartItems = state.cartItems.filter(
          (product) => product.productId !== productId
        );
      } else {
        item.qty = Math.min(
          Math.max(1, Number(qty) || 1),
          stock
        );
      }

      saveCart(state.cartItems);
    },

    // Remove product
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.productId !== action.payload
      );

      saveCart(state.cartItems);
    },

    // Clear entire cart
    clearCart: (state) => {
      state.cartItems = [];
      localStorage.removeItem('cartItems');
    },

    // Synchronize stock with latest product data
    syncCartStock: (state, action) => {
      const products = action.payload;

      state.cartItems = state.cartItems
        .map((item) => {
          const latestProduct = products.find(
            (product) =>
              product._id === item.productId ||
              product.productId === item.productId
          );

          if (!latestProduct) return item;

          const stock = getStock(latestProduct);

          return {
            ...item,
            stock,
            qty: Math.min(item.qty, stock),
          };
        })
        .filter((item) => item.stock > 0);

      saveCart(state.cartItems);
    },
  },
});

export const {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  syncCartStock,
} = cartSlice.actions;

export default cartSlice.reducer;
