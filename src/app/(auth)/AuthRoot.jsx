'use client';
import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '../../store/store';

// Client-side part of the admin auth layout (login, forgot password).
// <html>, <body> and the page head come from layout.js.
export default function AuthRoot({ children }) {
  return (
    <>
      <Toaster position="bottom-center" />
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          {children}
        </PersistGate>
      </Provider>
    </>
  );
}
