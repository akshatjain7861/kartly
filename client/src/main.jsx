import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import toast, { Toaster } from 'react-hot-toast';
import { logout, store } from './store';
import App from './App';
import './index.css';

window.addEventListener('kartly:unauthorized', () => {
  if (!store.getState().auth.token) return;
  store.dispatch(logout());
  toast.error('Your session has ended, please sign in again', { id: 'session-ended' });
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster position="bottom-center" toastOptions={{ style: { borderRadius: '12px', fontSize: '14px' } }} />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
