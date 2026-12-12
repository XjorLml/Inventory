"use client";

import { Toaster } from "sonner";
import { CircleCheck, CircleX, Info, LoaderCircle, TriangleAlert, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";

// Clears the floating bottom nav and the home indicator (see globals.css)
const ABOVE_NAV = { bottom: "var(--nav-space)" };

// Lucide icons in the status colours, in place of sonner's own
export const TOAST_ICONS = {
  success: <CircleCheck size={20} className="text-success" aria-hidden="true" />,
  info: <Info size={20} className="text-rain" aria-hidden="true" />,
  warning: <TriangleAlert size={20} className="text-warning" aria-hidden="true" />,
  error: <CircleX size={20} className="text-danger" aria-hidden="true" />,
  loading: (
    <LoaderCircle size={20} className="text-muted-foreground motion-safe:animate-spin" aria-hidden="true" />
  ),
  close: <X size={14} aria-hidden="true" />,
};

export default function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme ?? "system"}
      position="bottom-center"
      offset={ABOVE_NAV}
      mobileOffset={ABOVE_NAV}
      icons={TOAST_ICONS}
      style={{
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
        "--border-radius": "var(--radius-card)",
      }}
      toastOptions={{
        className: "font-sans shadow-overlay",
        // Room for the 20px icons; sonner's slot is 16px
        classNames: { icon: "size-5!" },
      }}
    />
  );
}
