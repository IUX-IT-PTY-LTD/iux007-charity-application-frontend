'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export default function DynamicHead() {
  const pathname = usePathname();
  const { status, getSetting } = useSiteSettings();

  const updateHeadElements = (finalSettings) => {
    if (typeof document !== 'undefined') {
      // Update title
      document.title = finalSettings.site_name;

      // Update or create favicon
      let favicon = document.querySelector('link[rel="icon"]') || document.createElement('link');
      favicon.rel = 'icon';
      // The logo can be PNG/JPEG/SVG: drop the type/size of the default .ico
      favicon.removeAttribute('type');
      favicon.removeAttribute('sizes');
      favicon.href = finalSettings.logo || '/favicon.ico';
      if (!document.querySelector('link[rel="icon"]')) {
        document.head.appendChild(favicon);
      }

      // Update apple-touch-icon
      let appleIcon = document.querySelector('link[rel="apple-touch-icon"]') || document.createElement('link');
      appleIcon.rel = 'apple-touch-icon';
      appleIcon.href = finalSettings.logo || '/favicon.ico';
      if (!document.querySelector('link[rel="apple-touch-icon"]') && appleIcon.href) {
        document.head.appendChild(appleIcon);
      }

      // Update meta description
      let metaDesc = document.querySelector('meta[name="description"]') || document.createElement('meta');
      metaDesc.name = 'description';
      metaDesc.content = `${finalSettings.site_name} - Charity is Noble | Developed By IUX IT Pty Ltd`;
      if (!document.querySelector('meta[name="description"]')) {
        document.head.appendChild(metaDesc);
      }
    }
  };

  const siteName = getSetting('company_name');
  const logo = getSetting('company_logo');

  // Apply once settings are known (cached or fresh), and again on route changes.
  // If loading failed with nothing cached, leave the page's own title and icon.
  useEffect(() => {
    if (status === 'loading' || status === 'error') return;
    updateHeadElements({
      site_name: siteName || 'IUXIT-Charity-Application',
      logo,
    });
  }, [status, siteName, logo, pathname]);

  // This component doesn't render anything, it just manipulates the DOM
  return null;
}