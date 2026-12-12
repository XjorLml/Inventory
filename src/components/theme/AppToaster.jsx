"use client";

import { Toaster } from "sonner";
import { useTheme } from "./ThemeProvider";

// Clears the floating bottom nav and the home indicator (see globals.css)
const ABOVE_NAV = { bottom: "var(--nav-space)" };

export default function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme ?? "system"}
      position="bottom-center"
      offset={ABOVE_NAV}
      mobileOffset={ABOVE_NAV}
      style={{
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
        "--border-radius": "var(--radius-card)",
      }}
      toastOptions={{
        className: "font-sans shadow-overlay",
        // Room for Bitbit's 20px face (see src/lib/notify.js); sonner's slot is 16px
        classNames: { icon: "size-5!" },
      }}
    />
  );
}
