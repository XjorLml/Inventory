"use client";

import { DropdownMenu } from "radix-ui";
import { Check, Monitor, Moon, Sun, SunMoon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

// The same three choices as Settings' ThemeToggle
const OPTIONS = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

/**
 * A compact theme picker for tight spots such as the welcome page's top bar:
 * one button showing the current choice, opening Light, Dark and System.
 * Saves the same choice as Settings. Until hydration the choice isn't known,
 * so the button shows a sun and moon.
 */
export default function ThemeMenu({ className }) {
  const { theme, setTheme } = useTheme();
  const current = OPTIONS.find((option) => option.value === theme);
  const Icon = current?.Icon ?? SunMoon;
  const label = current ? `Theme: ${current.label}` : "Theme";

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60 data-[state=open]:bg-muted",
          className,
        )}
      >
        <Icon size={18} aria-hidden="true" />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-44 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-overlay motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in motion-safe:data-[state=open]:zoom-in-95"
        >
          <DropdownMenu.Label className="px-3 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
            Theme
          </DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={theme ?? ""} onValueChange={setTheme}>
            {OPTIONS.map(({ value, label: name, Icon: OptionIcon }) => (
              <DropdownMenu.RadioItem
                key={value}
                value={value}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm outline-none select-none data-[highlighted]:bg-muted data-[state=checked]:font-semibold"
              >
                <OptionIcon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                {name}
                <DropdownMenu.ItemIndicator className="ml-auto">
                  <Check size={16} aria-hidden="true" className="text-primary" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
