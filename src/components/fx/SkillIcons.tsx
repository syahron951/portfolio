// Ikon garis tipis (fallback bila Lottie keahlian belum diunduh). Buatan sendiri.

const base = { viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const skillIcons: Record<string, React.ReactNode> = {
  Frontend: (
    <svg {...base}>
      <rect x="4" y="6" width="24" height="18" rx="3" />
      <path d="M4 11h24M12 16l-3 2.5 3 2.5M20 16l3 2.5-3 2.5" />
    </svg>
  ),
  "Backend & ERP": (
    <svg {...base}>
      <rect x="6" y="5" width="20" height="7" rx="2" />
      <rect x="6" y="14" width="20" height="7" rx="2" />
      <path d="M10 8.5h.01M10 17.5h.01M16 21v5M11 27h10" />
    </svg>
  ),
  Mobile: (
    <svg {...base}>
      <rect x="10" y="4" width="12" height="24" rx="3" />
      <path d="M14.5 24.5h3" />
    </svg>
  ),
  "Infra & Tools": (
    <svg {...base}>
      <path d="M19.5 6.5a5 5 0 0 0-6 6.6L6.5 20a2.1 2.1 0 1 0 3 3l6.9-7a5 5 0 0 0 6.6-6l-3 3-2.6-.6-.6-2.6 3-3Z" />
    </svg>
  ),
};

export const skillLottie: Record<string, string> = {
  Frontend: "skill-frontend",
  "Backend & ERP": "skill-backend",
  Mobile: "skill-mobile",
  "Infra & Tools": "skill-tools",
};
