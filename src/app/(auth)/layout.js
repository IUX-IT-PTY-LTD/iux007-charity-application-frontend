import { headers } from 'next/headers';
import '../../styles/globals.css';
import AuthRoot from './AuthRoot';
import { fetchSiteSettings, buildSiteMetadata } from '@/lib/siteMetadata';

// Admin login / forgot password: tab title ("<company> - Admin Panel") and
// favicon (company logo) of the site being visited, rendered on the server.
export async function generateMetadata() {
  const host = (await headers()).get('host');
  return buildSiteMetadata(await fetchSiteSettings(host), {
    titleSuffix: 'Admin Panel',
    fallbackTitle: 'Charity Admin',
  });
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex justify-center items-center h-screen w-full">
        <AuthRoot>{children}</AuthRoot>
      </body>
    </html>
  );
}
