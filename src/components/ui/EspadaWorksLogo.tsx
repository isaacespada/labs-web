/**
 * @file EspadaWorksLogo.tsx
 * @module ui
 * @tags @tag:ui:component @tag:flow:brand
 * @summary Emblema vectorial oficial de EspadaWorks: hemisferios cerebrales simétricos atravesados verticalmente por una espada.
 */

interface EspadaWorksLogoProps {
  className?: string;
}

export function EspadaWorksLogo({ className = 'h-5 w-5' }: EspadaWorksLogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Hemisferio cerebral izquierdo */}
      <path
        d="M9.4 6.0C7.5 5.3 5.5 6.5 5.2 8.4C3.7 9.0 3.1 10.9 3.9 12.5C3.2 14.0 4.0 15.8 5.6 16.3C6.3 17.6 8.0 18.2 9.4 17.4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.4 9.7C7.4 9.7 8.1 10.4 8.2 11.3M6.1 13.7C7.1 13.5 7.9 14.0 8.2 14.8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Hemisferio cerebral derecho (simétrico) */}
      <path
        d="M14.6 6.0C16.5 5.3 18.5 6.5 18.8 8.4C20.3 9.0 20.9 10.9 20.1 12.5C20.8 14.0 20.0 15.8 18.4 16.3C17.7 17.6 16.0 18.2 14.6 17.4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.6 9.7C16.6 9.7 15.9 10.4 15.8 11.3M17.9 13.7C16.9 13.5 16.1 14.0 15.8 14.8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Espada vertical central: hoja afilada + guarda + empuñadura + pomo */}
      <path
        d="M12 2.1L13.35 5.1L12.75 16.9H11.25L10.65 5.1L12 2.1Z"
        fill="currentColor"
      />
      <path
        d="M8.8 17.0H15.2M12 17.0V20.9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="12" cy="21.5" r="1.05" fill="currentColor" />
    </svg>
  );
}
