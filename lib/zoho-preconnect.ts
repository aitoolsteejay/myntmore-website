const ZOHO_EMBED_URL = "https://meetingwithteejay.zohobookings.com/portal-embed#/4203790000004903007";

const PRECONNECT_ORIGINS: { href: string; crossOrigin?: string }[] = [
  { href: "https://meetingwithteejay.zohobookings.com" },
  { href: "https://static.zohocdn.com", crossOrigin: "anonymous" },
  { href: "https://us4-internaliplocation.zoho.com" },
];

let warmed = false;

/**
 * Warms DNS/TCP/TLS connections and prefetches the Zoho Bookings embed document
 * before or as the visitor opens `/book-a-call`.
 */
export function warmZohoBookings() {
  if (typeof document === "undefined" || warmed) return;
  warmed = true;

  for (const { href, crossOrigin } of PRECONNECT_ORIGINS) {
    if (!document.head.querySelector(`link[rel="preconnect"][href="${href}"]`)) {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = href;
      if (crossOrigin) link.crossOrigin = crossOrigin;
      document.head.appendChild(link);
    }
  }

  if (!document.head.querySelector(`link[rel="prefetch"][href="${ZOHO_EMBED_URL}"]`)) {
    const prefetch = document.createElement("link");
    prefetch.rel = "prefetch";
    prefetch.as = "document";
    prefetch.href = ZOHO_EMBED_URL;
    document.head.appendChild(prefetch);
  }
}
