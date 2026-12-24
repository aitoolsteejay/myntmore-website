import localFont from "next/font/local";

// Self-hosted Montserrat (SIL OFL), Latin subset, variable 400-800, from Google Fonts. Used on the mentorship page.
// Its own module so only pages that import it preload it (same reason as caveat.ts).
export const montserrat = localFont({
  src: "./Montserrat-latin-variable.woff2",
  variable: "--font-montserrat",
  display: "swap",
  weight: "400 800",
});
