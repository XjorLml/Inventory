import { Fredoka, Geist } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import AppToaster from "@/components/theme/AppToaster";
import { THEME_COLORS, themeScript } from "@/components/theme/theme";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

// Rounded display face for headings and the wordmark
const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

export const metadata = {
  manifest: "/manifest.json",
  applicationName: "Pantry",
  title: { default: "Pantry", template: "%s · Pantry" },
  description:
    "Keep count of what you have at home and stock up before the rainy season.",
  // Bitbit's head from the brand art (scripts/build-brand-assets.mjs)
  icons: {
    icon: [
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    // Dark status-bar text: white (black-translucent) vanished on the cream header
    statusBarStyle: "default",
    title: "Pantry",
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the head script sets the theme class
    // before React hydrates
    <html
      lang="en"
      className={`${geist.variable} ${fredoka.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
          <AppToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
