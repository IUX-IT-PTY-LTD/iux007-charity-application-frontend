'use client';

import DynamicHead from '@/components/shared/DynamicHead';
import Header from '@/components/shared/header';
import Footer from '@/components/shared/footer';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '../../store/store';
import { ColorSchemeProvider } from '@/contexts/ColorSchemeContext';

// Client-side parts of the public site layout (store, color scheme, header, footer)
export default function FrontendShell({ children }) {
  return (
    <>
      <DynamicHead />
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <ColorSchemeProvider>
            <Header />
            {children}
            <Footer />
          </ColorSchemeProvider>
        </PersistGate>
      </Provider>
    </>
  );
}
