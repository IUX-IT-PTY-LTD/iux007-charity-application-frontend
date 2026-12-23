import { headers } from 'next/headers';
import { Poppins } from 'next/font/google';
import '../../styles/globals.css';
import FrontendShell from './FrontendShell';
import { fetchSiteSettings, buildSiteMetadata } from '@/lib/siteMetadata';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'], // Specify the weights you want to use
});

// Title, description and favicon of the site being visited (hafcai.org,
// bicnsw.org.au, ...), rendered on the server so the browser tab and link
// previews show the right logo and name from the first response.
export async function generateMetadata() {
  const host = (await headers()).get('host');
  return buildSiteMetadata(await fetchSiteSettings(host));
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={poppins.className}>
        <FrontendShell>{children}</FrontendShell>
      </body>
    </html>
  );
}
