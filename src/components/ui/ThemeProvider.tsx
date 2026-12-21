/**
 * @file ThemeProvider.tsx
 * @module ui
 * @tags @tag:ui:component @tag:flow:theme @tag:data:preferences
 * @summary Proveedor de tema Modo Noche / Modo Día basado en next-themes.
 */
'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ReactNode } from 'react';

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="dark" enableSystem>
      {children}
    </NextThemesProvider>
  );
}
