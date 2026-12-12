import { configureStore, createSlice } from '@reduxjs/toolkit';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode) — app still works for this session */
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: load('kartly_auth', { user: null, token: null }),
  reducers: {
    setCredentials: (state, { payload }) => {
      state.user = payload.user;
      state.token = payload.token;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
    },
  },
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: load('kartly_cart', { items: [], open: false }),
  reducers: {
    addToCart: (state, { payload }) => {
      const { product, qty = 1 } = payload;
      const line = state.items.find((i) => i._id === product._id);
      if (line) line.qty = Math.min(product.stock, line.qty + qty);
      else
        state.items.push({
          _id: product._id,
          slug: product.slug,
          name: product.name,
          image: product.thumbnail || product.images?.[0] || '',
          price: product.price,
          stock: product.stock,
          qty: Math.min(product.stock, qty),
        });
      state.open = true;
    },
    setQty: (state, { payload }) => {
      const line = state.items.find((i) => i._id === payload.id);
      if (line) line.qty = Math.max(1, Math.min(line.stock, payload.qty));
    },
    removeFromCart: (state, { payload }) => {
      state.items = state.items.filter((i) => i._id !== payload);
    },
    clearCart: (state) => {
      state.items = [];
    },
    setCartOpen: (state, { payload }) => {
      state.open = payload;
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export const { addToCart, setQty, removeFromCart, clearCart, setCartOpen } = cartSlice.actions;

export const store = configureStore({
  reducer: { auth: authSlice.reducer, cart: cartSlice.reducer },
});

store.subscribe(() => {
  const { auth, cart } = store.getState();
  save('kartly_auth', auth.token ? auth : null);
  save('kartly_cart', { items: cart.items, open: false });
});
