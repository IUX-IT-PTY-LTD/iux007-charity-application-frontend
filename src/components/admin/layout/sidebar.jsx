'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Menu as MenuIcon,
  Calendar,
  FileText,
  HelpCircle,
  Images,
  LogOut,
  Settings,
  User,
  Building,
  ChevronDown,
  ChevronRight,
  Contact,
  Shield,
  UserCircle,
  Globe, // Added for Website section
  Info, // Added for About Us
  Layout, // Added for Page Builder
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useAdminContext } from '@/components/admin/layout/admin-context';
import { logout } from '@/api/services/admin/authService';
import { getAllSettings } from '@/api/services/admin/settingsService';

// Import permission hooks
import { PermissionProvider, usePermissionContext } from '@/api/contexts/PermissionContext';
import {
  useUserPermissions,
  useMenuPermissions,
  useEventPermissions,
  useFaqPermissions,
  useSliderPermissions,
  useProfilePermissions,
  useAdminPermissions,
  useRolePermissions,
  usePermissionManagement,
} from '@/api/hooks/useModulePermissions';

// Navigation items with permission checks
const getNavigationItems = (permissions, isSuperAdmin = false) => {
  const items = [];

  // Dashboard - always visible (no permission required)
  items.push({
    id: 'dashboard',
    name: 'Dashboard',
    href: '/admin/dashboard',
    icon: LayoutDashboard,
    visible: true,
    order: 1,
  });

  // Users module
  if (isSuperAdmin || permissions.users.hasAccess) {
    items.push({
      id: 'users',
      name: 'Users',
      href: '/admin/users',
      icon: User,
      visible: true,
      order: 2,
    });
  }

  // Events module
  if (isSuperAdmin || permissions.events.hasAccess) {
    items.push({
      id: 'events',
      name: 'Events',
      href: '/admin/events',
      icon: Calendar,
      visible: true,
      order: 3,
    });
  }

  // Website submenu - only show if user has access to any website-related permissions
  const websiteSubmenuItems = [];

  // Page Builder - always visible (no permission required for content management)
  websiteSubmenuItems.push({
    id: 'website-page-builder',
    name: 'Page Builder',
    href: '/admin/page-builder',
    icon: Layout,
    order: 1,
  });

  // Menus
  if (isSuperAdmin || permissions.menus.hasAccess) {
    websiteSubmenuItems.push({
      id: 'website-menus',
      name: 'Menus',
      href: '/admin/menus',
      icon: MenuIcon,
      order: 2,
    });
  }

  // FAQs
  if (isSuperAdmin || permissions.faqs.hasAccess) {
    websiteSubmenuItems.push({
      id: 'website-faqs',
      name: 'FAQs',
      href: '/admin/faqs',
      icon: HelpCircle,
      order: 3,
    });
  }

  // Sliders
  if (isSuperAdmin || permissions.sliders.hasAccess) {
    websiteSubmenuItems.push({
      id: 'website-sliders',
      name: 'Sliders',
      href: '/admin/sliders',
      icon: Images,
      order: 4,
    });
  }

  // Sort website submenu items by order
  websiteSubmenuItems.sort((a, b) => a.order - b.order);

  // Only show Website menu if user has access to any website feature or is super admin
  if (isSuperAdmin || websiteSubmenuItems.length > 0) {
    items.push({
      id: 'website',
      name: 'Website',
      icon: Globe,
      submenu: websiteSubmenuItems,
      visible: true,
      order: 4,
    });
  }

  // Settings - always visible (application level)
  items.push({
    id: 'settings',
    name: 'Settings',
    href: '/admin/settings',
    icon: Settings,
    visible: true,
    order: 5,
  });

  // Profile - always visible (application level)
  // if (isSuperAdmin || permissions.profiles.hasAccess) {
  //   items.push({
  //     id: 'profile',
  //     name: 'My Profile',
  //     href: '/admin/profile',
  //     icon: UserCircle,
  //     visible: true,
  //     order: 6,
  //   });
  // }

  // Organization submenu - only show if user has access to any org-related permissions
  const orgSubmenuItems = [];

  // Admin Management
  if (isSuperAdmin || permissions.admins.hasAccess) {
    orgSubmenuItems.push({
      id: 'org-admins',
      name: 'Admin Management',
      href: '/admin/org/admin',
      icon: UserCircle,
      order: 1,
    });
  }

  // Role Management
  if (isSuperAdmin || permissions.roles.hasAccess) {
    orgSubmenuItems.push({
      id: 'org-roles',
      name: 'Role Management',
      href: '/admin/org/roles',
      icon: Shield,
      order: 2,
    });
  }

  // Permission Management
  if (isSuperAdmin || permissions.permissions.hasAccess) {
    orgSubmenuItems.push({
      id: 'org-permissions',
      name: 'Permission Management',
      href: '/admin/pms',
      icon: Settings,
      order: 3,
    });
  }

  // Sort submenu items by order
  orgSubmenuItems.sort((a, b) => a.order - b.order);

  // Only show Organization menu if user has access to any org feature or is super admin
  if (isSuperAdmin || orgSubmenuItems.length > 0) {
    items.push({
      id: 'organization',
      name: 'Organization',
      icon: Building,
      submenu: orgSubmenuItems,
      visible: true,
      order: 7,
    });
  }

  // if (permissions.events.hasAccess) {
  items.push({
    id: 'submitted',
    name: 'Submitted Requests',
    href: '/admin/requests/submitted',
    icon: Calendar,
    visible: true,
    order: 8,
  });
  // }

  // if (permissions.events.hasAccess) {
  items.push({
    id: 'under-review',
    name: 'Under Review Requests',
    href: '/admin/requests/under-review',
    icon: Calendar,
    visible: true,
    order: 9,
  });
  // }

  // if (permissions.events.hasAccess) {
  items.push({
    id: 'approved',
    name: 'Approved Requests',
    href: '/admin/requests/approved',
    icon: Calendar,
    visible: true,
    order: 10,
  });
  // }

  // Sort items by order and filter visible ones
  return items.filter((item) => item.visible).sort((a, b) => a.order - b.order);
};

// Component to get all permissions
const useAllModulePermissions = () => {
  const users = useUserPermissions();
  const menus = useMenuPermissions();
  const events = useEventPermissions();
  const faqs = useFaqPermissions();
  const sliders = useSliderPermissions();
  const profiles = useProfilePermissions();
  const admins = useAdminPermissions();
  const roles = useRolePermissions();
  const permissions = usePermissionManagement();

  const isLoading =
    users.isLoading ||
    menus.isLoading ||
    events.isLoading ||
    faqs.isLoading ||
    sliders.isLoading ||
    profiles.isLoading ||
    admins.isLoading ||
    roles.isLoading ||
    permissions.isLoading;

  return {
    users,
    menus,
    events,
    faqs,
    sliders,
    profiles,
    admins,
    roles,
    permissions,
    isLoading,
  };
};

// Company logo and name at the top of the sidebar, with the signed-in admin below.
// The logo is scaled to fit a rounded square (never cropped into a circle).
const SidebarBrand = ({ logoUrl, companyName, isLoadingLogo, adminProfile, isLoadingProfile }) => {
  const adminName = adminProfile?.name || 'Administrator';
  const initial = (companyName || adminName).trim().charAt(0).toUpperCase() || 'A';

  return (
    <div className="flex items-center flex-1 gap-2.5 min-w-0">
      <Avatar className="h-9 w-9 rounded-md border border-gray-200 bg-white dark:border-gray-700">
        {logoUrl && (
          <AvatarImage
            src={logoUrl}
            alt={companyName ? `${companyName} logo` : 'Company logo'}
            className="object-contain p-1"
          />
        )}
        <AvatarFallback
          className={cn(
            'rounded-md text-sm font-semibold',
            isLoadingLogo
              ? 'animate-pulse bg-gray-100 dark:bg-gray-700'
              : 'bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
          )}
        >
          {isLoadingLogo ? null : initial}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col min-w-0 text-sm">
        {isLoadingLogo ? (
          <span className="h-4 w-32 rounded bg-gray-100 dark:bg-gray-700 animate-pulse" />
        ) : (
          <span
            className="text-[13px] font-semibold leading-tight text-gray-900 dark:text-white line-clamp-2 break-words"
            title={companyName || undefined}
          >
            {companyName || adminName}
          </span>
        )}
        <span
          className="mt-0.5 text-xs leading-tight text-gray-500 dark:text-gray-400 truncate"
          title={adminProfile?.email || undefined}
        >
          {isLoadingProfile ? 'Loading...' : adminName}
        </span>
      </div>
    </div>
  );
};

// Main sidebar component with permission logic
function AdminSidebarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [expandedMenus, setExpandedMenus] = React.useState(new Set());
  const [logoUrl, setLogoUrl] = React.useState(null);
  const [companyName, setCompanyName] = React.useState('');
  const [isLoadingLogo, setIsLoadingLogo] = React.useState(true);
  const { adminProfile, isLoadingProfile, clearProfile } = useAdminContext();

  // Get all module permissions
  const modulePermissions = useAllModulePermissions();

  // Get permission context for overall loading state
  const { isLoading: permissionContextLoading, isInitialized } = usePermissionContext();

  // Fetch logo from settings
  React.useEffect(() => {
    const fetchLogo = async () => {
      try {
        setIsLoadingLogo(true);
        const response = await getAllSettings();
        const settings = Array.isArray(response?.data) ? response.data : [];
        const getValue = (key) => settings.find((setting) => setting?.key === key)?.value || null;
        setLogoUrl(getValue('company_logo'));
        setCompanyName(getValue('company_name') || '');
      } catch (error) {
        console.error('Error fetching logo from settings:', error);
        setLogoUrl(null);
      } finally {
        setIsLoadingLogo(false);
      }
    };

    fetchLogo();
  }, []);

  // Check if user is super admin
  const isSuperAdmin = React.useMemo(() => {
    return adminProfile?.role?.name?.toLowerCase() === 'super admin' || 
           adminProfile?.role_name?.toLowerCase() === 'super admin' ||
           adminProfile?.is_super_admin === true;
  }, [adminProfile]);

  // Generate navigation items based on permissions
  const navigationItems = React.useMemo(() => {
    if (modulePermissions.isLoading || !isInitialized) {
      return []; // Return empty array while loading
    }
    return getNavigationItems(modulePermissions, isSuperAdmin);
  }, [
    modulePermissions.isLoading,
    isInitialized,
    isSuperAdmin,
    modulePermissions.users.hasAccess,
    modulePermissions.menus.hasAccess,
    modulePermissions.events.hasAccess,
    modulePermissions.faqs.hasAccess,
    modulePermissions.sliders.hasAccess,
    modulePermissions.profiles.hasAccess,
    modulePermissions.admins.hasAccess,
    modulePermissions.roles.hasAccess,
    modulePermissions.permissions.hasAccess,
  ]);

  // Check if a path is active
  const isActive = React.useCallback(
    (href) => {
      if (href === '/admin/dashboard') {
        return pathname === href;
      }
      return pathname.startsWith(href);
    },
    [pathname]
  );

  // Check if any submenu item is active
  const isSubmenuActive = React.useCallback(
    (submenu) => {
      return submenu.some((item) => isActive(item.href));
    },
    [isActive]
  );

  // Toggle submenu expansion
  const toggleSubmenu = React.useCallback((itemId) => {
    setExpandedMenus((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  }, []);

  // Auto-expand menus that have active items
  React.useEffect(() => {
    if (navigationItems.length === 0) return;

    navigationItems.forEach((item) => {
      if (item.submenu && isSubmenuActive(item.submenu)) {
        setExpandedMenus((prev) => new Set(prev).add(item.id));
      }
    });
  }, [pathname]);

  // Handle logout
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      // Clear the admin profile from context immediately
      clearProfile();

      // Use the authService logout function
      const response = await logout();

      // Show success message
      toast.success(response.message || 'Logged out successfully');

      // Redirect to login page
      router.push('/admin/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('An error occurred during logout');

      // Redirect to login page even if logout fails
      router.push('/admin/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Get admin initials for avatar fallback
  const getInitials = () => {
    if (!adminProfile || !adminProfile.name) return 'SA';

    const nameParts = adminProfile.name.split(' ');
    if (nameParts.length === 1) return nameParts[0].substring(0, 2).toUpperCase();

    return (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
  };

  const renderNavigationItem = (item) => {
    // If item has submenu, render collapsible menu
    if (item.submenu) {
      const isExpanded = expandedMenus.has(item.id);
      const hasActiveSubmenu = isSubmenuActive(item.submenu);

      return (
        <div key={item.id}>
          <button
            onClick={() => toggleSubmenu(item.id)}
            className={cn(
              'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white',
              hasActiveSubmenu && 'bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
            )}
          >
            <div className="flex items-center">
              {item.icon && <item.icon className="h-5 w-5 flex-shrink-0 mr-3" />}
              <span>{item.name}</span>
            </div>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          {isExpanded && (
            <div className="ml-6 mt-1 space-y-1">
              {item.submenu.map((subItem) => (
                <Link
                  key={subItem.id}
                  href={subItem.href}
                  className={cn(
                    'flex items-center rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white',
                    isActive(subItem.href) &&
                      'bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                  )}
                >
                  {subItem.icon && <subItem.icon className="h-4 w-4 flex-shrink-0 mr-3" />}
                  <span>{subItem.name}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Regular menu item with href
    return (
      <Link
        key={item.id}
        href={item.href}
        className={cn(
          'flex items-center rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white',
          isActive(item.href) && 'bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
        )}
      >
        {item.icon && <item.icon className="h-5 w-5 flex-shrink-0 mr-3" />}
        <span>{item.name}</span>
      </Link>
    );
  };

  // Show loading state while permissions are being loaded
  if (modulePermissions.isLoading || permissionContextLoading || !isInitialized) {
    return (
      <div className="flex flex-col h-full bg-white dark:bg-gray-800">
        {/* Sidebar Header */}
        <div className="flex items-center h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          <SidebarBrand
            logoUrl={logoUrl}
            companyName={companyName}
            isLoadingLogo={isLoadingLogo}
            adminProfile={adminProfile}
            isLoadingProfile={isLoadingProfile}
          />
        </div>

        {/* Loading Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-2">
            {/* Show skeleton for menu items */}
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center px-3 py-2">
                  <div className="h-5 w-5 bg-gray-200 dark:bg-gray-700 rounded mr-3"></div>
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 mt-auto border-t border-gray-200 dark:border-gray-700">
          <div className="flex w-full items-center px-3 py-2">
            <LogOut className="h-5 w-5 flex-shrink-0 mr-3 text-gray-400" />
            <span className="text-sm text-gray-400">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      {/* Sidebar Header */}
      <div className="flex items-center h-16 px-4 border-b border-gray-200 dark:border-gray-700">
        <SidebarBrand
          logoUrl={logoUrl}
          companyName={companyName}
          isLoadingLogo={isLoadingLogo}
          adminProfile={adminProfile}
          isLoadingProfile={isLoadingProfile}
        />
      </div>

      {/* Sidebar Navigation */}
      <div className="flex-1 overflow-y-auto py-4 px-3">
        <nav className="space-y-1">
          {navigationItems.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">No modules available</p>
            </div>
          ) : (
            navigationItems.map(renderNavigationItem)
          )}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 mt-auto border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className={cn(
            'flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20',
            isLoggingOut && 'opacity-70 cursor-not-allowed'
          )}
        >
          <LogOut className="h-5 w-5 flex-shrink-0 mr-3" />
          <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
        </button>
      </div>
    </div>
  );
}

// Wrapper component that provides permission context
export function AdminSidebar() {
  return (
    <PermissionProvider>
      <AdminSidebarContent />
    </PermissionProvider>
  );
}
