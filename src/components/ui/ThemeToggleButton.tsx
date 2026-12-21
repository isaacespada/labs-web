/**
 * @file ThemeToggleButton.tsx
 * @module ui
 * @tags @tag:ui:button @tag:flow:theme @tag:data:preferences
 * @summary Botón canónico de cambio entre modo noche y modo día.
 */
'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function ThemeToggleButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Cambiar tema"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-fg-muted"
      >
        <Sun className="h-4 w-4 opacity-40" />
      </button>
    );
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
      title={isDark ? 'Modo día' : 'Modo noche'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-fg transition hover:bg-surface-muted"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
