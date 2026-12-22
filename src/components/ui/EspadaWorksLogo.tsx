/**
 * @file EspadaWorksLogo.tsx
 * @module ui
 * @tags @tag:ui:component @tag:flow:brand
 * @summary Emblema oficial de EspadaWorks (cerebro + espada vertical) adaptado automáticamente a Modo Día y Modo Noche.
 */

interface EspadaWorksLogoProps {
  className?: string;
}

export function EspadaWorksLogo({ className = 'h-8 w-8' }: EspadaWorksLogoProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-[#ffffff] dark:bg-[#09090b] ${className}`}
    >
      <img
        src="/brand/espadaworks-avatar-light.jpg"
        alt="EspadaWorks"
        className="h-full w-full scale-[1.18] object-cover dark:hidden"
      />
      <img
        src="/brand/espadaworks-avatar-dark.jpg"
        alt="EspadaWorks"
        className="hidden h-full w-full scale-[1.18] object-cover dark:block"
      />
    </span>
  );
}
