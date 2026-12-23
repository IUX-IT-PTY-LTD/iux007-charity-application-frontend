import { headers } from 'next/headers';
import { Poppins } from 'next/font/google';
import '../../styles/globals.css';
import AdminRoot from './AdminRoot';
import { fetchSiteSettings, buildSiteMetadata } from '@/lib/siteMetadata';

// Import font outside of component to avoid re-instantiation
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

// Tab title ("<company> - Admin Panel") and favicon (company logo) of the
// site being visited, rendered on the server so they are right from the
// first response.
export async function generateMetadata() {
  const host = (await headers()).get('host');
  return buildSiteMetadata(await fetchSiteSettings(host), {
    titleSuffix: 'Admin Panel',
    fallbackTitle: 'Charity Admin',
  });
}

export default function AdminLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={poppins.className}>
      <AdminRoot>{children}</AdminRoot>
    </html>
  );
}
