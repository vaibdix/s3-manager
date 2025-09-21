// components/mode-toggle.jsx
import * as SwitchPrimitives from "@radix-ui/react-switch";
import * as React from "react";

import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

export function ModeToggle({ className }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const isDark = mounted ? theme === "dark" : false;

  const handleToggle = (checked) => {
    setTheme(checked ? "dark" : "light");
  };

  if (!mounted) {
    return (
      <div
        className={cn(
          "inline-flex items-center rounded-full p-1 border-[var(--color-border)] bg-[var(--color-background)] opacity-60 h-10 w-[5rem]",
          className
        )}
        aria-label="Toggle theme (loading)"
      />
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full p-1 border-[var(--color-border)] bg-[var(--color-background)]",
        className
      )}
      aria-label="Toggle theme"
    >
      <SwitchPrimitives.Root
        checked={isDark}
        onCheckedChange={handleToggle}
        className={cn(
          "relative inline-flex h-8 w-[4.25rem] cursor-pointer items-center rounded-full bg-[var(--color-secondary)] shadow-[inset_0_0_0_1px_var(--color-border)] focus-visible:outline-none focus-visible:ring-0"
        )}
      >
        {/* Sun icon */}
        <span
          className={cn(
            "absolute left-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full p-1.5 transition-colors",
            isDark
              ? "text-[var(--color-muted-foreground)]"
              : "bg-[var(--color-card)] text-[var(--color-foreground)]"
          )}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" />
            <path d="m19.07 4.93-1.41 1.41" />
          </svg>
        </span>

        {/* Moon icon */}
        <span
          className={cn(
            "absolute right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full p-1.5 transition-colors",
            isDark
              ? "bg-[var(--color-card)] text-[var(--color-foreground)]"
              : "text-[var(--color-muted-foreground)]"
          )}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        </span>

        {/* hidden thumb for Radix */}
        <span className="pointer-events-none absolute h-0 w-0 overflow-hidden" />
      </SwitchPrimitives.Root>
    </div>
  );
}
