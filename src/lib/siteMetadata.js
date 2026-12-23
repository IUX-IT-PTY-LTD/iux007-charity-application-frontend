import { getDomainConfig } from '@/utils/domainConfig';

const API_VERSION = 'v1';
const SETTINGS_REVALIDATE_SECONDS = 300;
const SETTINGS_TIMEOUT_MS = 5000;

const DEFAULT_TITLE = 'Charity';

/**
 * Fetch the public settings of the site being requested, on the server.
 * The site (and so its API) is chosen from the request host with the same
 * domain table the browser uses (src/utils/domainConfig.js).
 * Cached per API URL for a few minutes; returns null on any failure.
 *
 * @param {string|null} host - Request host, e.g. "hafcai.org"
 * @returns {Promise<Array|null>} Settings list, or null
 */
export async function fetchSiteSettings(host) {
  const apiBase = getDomainConfig(host || undefined)?.API_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL;
  if (!apiBase) return null;

  try {
    const response = await fetch(`${apiBase}/${API_VERSION}/settings`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: SETTINGS_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(SETTINGS_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const json = await response.json();
    return json?.status === 'success' && Array.isArray(json.data) ? json.data : null;
  } catch {
    return null;
  }
}

/**
 * Build page metadata (title, description, favicon) from site settings.
 * Only absolute http(s) logo URLs are used as the icon; anything else falls
 * back to /favicon.ico.
 *
 * @param {Array|null} settings - Settings list from fetchSiteSettings
 * @param {object} [options]
 * @param {string} [options.titleSuffix] - Appended to the company name, e.g. "Admin Panel"
 * @param {string} [options.fallbackTitle] - Title when no company name is set
 */
export function buildSiteMetadata(settings, { titleSuffix, fallbackTitle = DEFAULT_TITLE } = {}) {
  const get = (key) => settings?.find((item) => item?.key === key)?.value || null;
  const companyName = get('company_name');
  const name = companyName || DEFAULT_TITLE;
  const logo = get('company_logo');
  const icon = logo && /^https?:\/\//i.test(logo) ? logo : '/favicon.ico';
  const title = companyName ? (titleSuffix ? `${companyName} - ${titleSuffix}` : companyName) : fallbackTitle;

  return {
    title,
    description: `${name} - Charity is Noble | Developed By IUX IT Pty Ltd`,
    icons: {
      icon: [{ url: icon }],
      apple: [{ url: icon }],
    },
  };
}
