"use client";

import { Toaster } from "sonner";
import { useTheme } from "./ThemeProvider";

// Clears the floating bottom nav and the home indicator
const ABOVE_NAV = { bottom: "calc(6rem + env(safe-area-inset-bottom))" };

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
      toastOptions={{ className: "font-sans shadow-overlay" }}
    />
  );
}
