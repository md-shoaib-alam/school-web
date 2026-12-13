import React from "react";

/**
 * Aurora Toast Info Glyph (Sky badge)
 */
export function DocumentGlyph({ className = "w-[26px] h-[26px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aurora-info-grad" x1="14" y1="0" x2="14" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="13" fill="url(#aurora-info-grad)" fillOpacity="0.18" stroke="#38BDF8" strokeWidth="1.6" />
      <circle cx="14" cy="9.2" r="1.4" fill="#0284C7" />
      <path d="M14 13V19.2" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Aurora Toast Success Glyph (Emerald badge)
 */
export function SuccessGlyph({ className = "w-[26px] h-[26px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aurora-success-grad" x1="14" y1="0" x2="14" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="13" fill="url(#aurora-success-grad)" fillOpacity="0.18" stroke="#34D399" strokeWidth="1.6" />
      <path d="M8.5 14.2L12 17.7L19.5 10.3" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Aurora Toast Error Glyph (Rose alert badge)
 */
export function ErrorGlyph({ className = "w-[26px] h-[26px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aurora-error-grad" x1="14" y1="0" x2="14" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="13" fill="url(#aurora-error-grad)" fillOpacity="0.18" stroke="#F87171" strokeWidth="1.6" />
      <path d="M9.5 9.5L18.5 18.5M18.5 9.5L9.5 18.5" stroke="#F87171" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Aurora Toast Warning Glyph (Amber badge)
 */
export function WarningGlyph({ className = "w-[26px] h-[26px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aurora-warning-grad" x1="14" y1="0" x2="14" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="13" fill="url(#aurora-warning-grad)" fillOpacity="0.18" stroke="#FBBF24" strokeWidth="1.6" />
      <path d="M14 8.5V14.5M14 18.5H14.01" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Aurora Toast Loading Spinner
 */
export function LoadingGlyph({ className = "w-[24px] h-[24px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} animate-spin`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
      <path
        d="M12 2C6.47715 2 2 6.47715 2 12"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Aurora Toast Close Cross Icon
 */
export function CloseIcon({ className = "w-[12px] h-[12px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5" />
    </svg>
  );
}
