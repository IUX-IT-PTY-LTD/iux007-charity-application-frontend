'use client';

import { AdminProvider } from '@/components/admin/layout/admin-context';
import AdminShell from '@/components/admin/layout/AdminShell';
import { Toaster } from '@/components/ui/sonner';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

// Import auth service
import { isAuthenticated } from '@/api/services/admin/authService';
import { PermissionProvider } from '@/api/contexts/PermissionContext';
import { ColorSchemeProvider } from '@/contexts/ColorSchemeContext';

// Client-side part of the admin root layout: auth check, admin shell and
// providers. Renders <body>; <html> and the page head come from layout.js.
export default function AdminRoot({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authStatus, setAuthStatus] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Auth-exempt routes that don't require authentication
  const authExemptRoutes = ['/admin/login'];
  const isAuthRoute = authExemptRoutes.some((route) => pathname.startsWith(route));

  useEffect(() => {
    // Check authentication using our auth service
    const checkAuth = () => {
      // Using localStorage-based authentication
      const authenticated = isAuthenticated();
      setAuthStatus(authenticated);

      // Only redirect if not already on an auth page and not authenticated
      if (!authenticated && !isAuthRoute) {
        router.push('/admin/login');
      }

      setIsLoading(false);
    };

    // Small delay to ensure client-side code runs properly
    // This helps with SSR/hydration issues
    const timer = setTimeout(() => {
      checkAuth();
    }, 100);

    return () => clearTimeout(timer);
  }, [pathname, router, isAuthRoute]);

  // Show a minimal loading state while checking authentication
  if (isLoading) {
    return (
      <body className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </body>
    );
  }

  // If it's an auth route (login, register, forgot-password), render without admin shell
  if (isAuthRoute) {
    return (
      <body className="admin-auth-layout antialiased">
        {children}
        <Toaster />
      </body>
    );
  }

  // For authenticated admin routes, render with admin shell
  if (authStatus) {
    return (
      <body className="overflow-hidden bg-background text-foreground antialiased">
        <ColorSchemeProvider>
          <AdminProvider>
            <AdminShell>
              <PermissionProvider>{children}</PermissionProvider>
            </AdminShell>
            <Toaster />
          </AdminProvider>
        </ColorSchemeProvider>
      </body>
    );
  }

  // This will rarely be reached due to the redirect in useEffect
  // But adding as a fallback - shows a basic loading state
  return (
    <body className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <p className="text-gray-600">Redirecting to login...</p>
      </div>
    </body>
  );
}
