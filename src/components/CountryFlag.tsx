import React from 'react';

export type CountryCode =
  | 'US'
  | 'RU'
  | 'ES'
  | 'AU'
  | 'BR'
  | 'EC'
  | 'ID'
  | 'JP'
  | 'GB'
  | 'MX'
  | 'IE'
  | 'DE'
  | 'PH'
  | 'KZ'
  | 'CU'
  | 'TH'
  | 'CA'
  | 'KR'
  | 'FR'
  | 'IT'
  | 'NL'
  | 'UA'
  | 'NG'
  | 'UN';

export function inferCountryCodeFromOrigin(origin: string): CountryCode {
  const s = (origin || '').toLowerCase();
  if (s.includes('indonesia') || s.includes('jakarta') || s.includes('bali') || s.includes('bandung') || s.includes('surabaya')) return 'ID';
  if (s.includes('japan') || s.includes('tokyo') || s.includes('osaka') || s.includes('jpn')) return 'JP';
  if (s.includes('spain') || s.includes('madrid') || s.includes('alicante') || s.includes('barcelona')) return 'ES';
  if (s.includes('russia') || s.includes('dagestan') || s.includes('moscow') || s.includes('siberia')) return 'RU';
  if (s.includes('australia') || s.includes('sydney') || s.includes('melbourne')) return 'AU';
  if (s.includes('brazil') || s.includes('brasil') || s.includes('rio') || s.includes('sao paulo')) return 'BR';
  if (s.includes('ecuador') || s.includes('chone') || s.includes('quito')) return 'EC';
  if (s.includes('mexico') || s.includes('mex') || s.includes('guadalajara') || s.includes('tijuana')) return 'MX';
  if (s.includes('ireland') || s.includes('dublin')) return 'IE';
  if (s.includes('uk') || s.includes('gbr') || s.includes('london') || s.includes('manchester') || s.includes('england') || s.includes('britain')) return 'GB';
  if (s.includes('germany') || s.includes('berlin') || s.includes('munich') || s.includes('hamburg')) return 'DE';
  if (s.includes('philippines') || s.includes('manila')) return 'PH';
  if (s.includes('kazakhstan') || s.includes('almaty')) return 'KZ';
  if (s.includes('cuba') || s.includes('havana')) return 'CU';
  if (s.includes('thailand') || s.includes('bangkok')) return 'TH';
  if (s.includes('canada') || s.includes('toronto') || s.includes('montreal')) return 'CA';
  if (s.includes('korea') || s.includes('seoul')) return 'KR';
  if (s.includes('france') || s.includes('paris')) return 'FR';
  if (s.includes('italy') || s.includes('rome') || s.includes('milan')) return 'IT';
  if (s.includes('netherlands') || s.includes('amsterdam')) return 'NL';
  if (s.includes('ukraine') || s.includes('kyiv')) return 'UA';
  if (s.includes('nigeria') || s.includes('lagos')) return 'NG';
  if (s.includes('usa') || s.includes('united states') || s.includes('ny') || s.includes('new york') || s.includes('las vegas') || s.includes('texas') || s.includes('chicago') || s.includes('los angeles') || s.includes('brooklyn') || s.includes('miami') || s.includes('philadelphia') || s.includes('detroit')) return 'US';
  return 'US';
}

export const CountryFlag: React.FC<{ origin: string; className?: string }> = ({
  origin,
  className = 'w-6 h-4',
}) => {
  const code = inferCountryCodeFromOrigin(origin);

  if (code === 'ID') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Indonesia">
        <rect width="24" height="8" fill="#dc2626" />
        <rect y="8" width="24" height="8" fill="#ffffff" />
      </svg>
    );
  }
  if (code === 'JP') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Japan">
        <rect width="24" height="16" fill="#ffffff" />
        <circle cx="12" cy="8" r="4.5" fill="#dc2626" />
      </svg>
    );
  }
  if (code === 'RU') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Russia">
        <rect width="24" height="5.4" fill="#ffffff" />
        <rect y="5.3" width="24" height="5.4" fill="#1d4ed8" />
        <rect y="10.7" width="24" height="5.3" fill="#dc2626" />
      </svg>
    );
  }
  if (code === 'ES') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Spain">
        <rect width="24" height="4" fill="#c8102e" />
        <rect y="4" width="24" height="8" fill="#facc15" />
        <rect y="12" width="24" height="4" fill="#c8102e" />
        <rect x="4.5" y="6" width="3" height="4" rx="0.5" fill="#991b1b" />
      </svg>
    );
  }
  if (code === 'DE') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Germany">
        <rect width="24" height="5.4" fill="#111827" />
        <rect y="5.3" width="24" height="5.4" fill="#dc2626" />
        <rect y="10.7" width="24" height="5.3" fill="#facc15" />
      </svg>
    );
  }
  if (code === 'UA') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Ukraine">
        <rect width="24" height="8" fill="#2563eb" />
        <rect y="8" width="24" height="8" fill="#facc15" />
      </svg>
    );
  }
  if (code === 'BR') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Brazil">
        <rect width="24" height="16" fill="#16a34a" />
        <polygon points="12,2 21,8 12,14 3,8" fill="#facc15" />
        <circle cx="12" cy="8" r="3" fill="#1e3a8a" />
      </svg>
    );
  }
  if (code === 'MX') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Mexico">
        <rect width="8" height="16" fill="#15803d" />
        <rect x="8" width="8" height="16" fill="#ffffff" />
        <rect x="16" width="8" height="16" fill="#dc2626" />
        <circle cx="12" cy="8" r="1.8" fill="#92400e" />
      </svg>
    );
  }
  if (code === 'IE') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Ireland">
        <rect width="8" height="16" fill="#16a34a" />
        <rect x="8" width="8" height="16" fill="#ffffff" />
        <rect x="16" width="8" height="16" fill="#f97316" />
      </svg>
    );
  }
  if (code === 'FR') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="France">
        <rect width="8" height="16" fill="#1d4ed8" />
        <rect x="8" width="8" height="16" fill="#ffffff" />
        <rect x="16" width="8" height="16" fill="#dc2626" />
      </svg>
    );
  }
  if (code === 'IT') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Italy">
        <rect width="8" height="16" fill="#16a34a" />
        <rect x="8" width="8" height="16" fill="#ffffff" />
        <rect x="16" width="8" height="16" fill="#dc2626" />
      </svg>
    );
  }
  if (code === 'NL') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Netherlands">
        <rect width="24" height="5.4" fill="#dc2626" />
        <rect y="5.3" width="24" height="5.4" fill="#ffffff" />
        <rect y="10.7" width="24" height="5.3" fill="#1d4ed8" />
      </svg>
    );
  }
  if (code === 'EC') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Ecuador">
        <rect width="24" height="8" fill="#facc15" />
        <rect y="8" width="24" height="4" fill="#1d4ed8" />
        <rect y="12" width="24" height="4" fill="#dc2626" />
      </svg>
    );
  }
  if (code === 'GB' || code === 'AU') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label={code === 'AU' ? 'Australia' : 'United Kingdom'}>
        <rect width="24" height="16" fill="#1e3a8a" />
        {code === 'GB' ? (
          <>
            <path d="M0,0 L24,16 M24,0 L0,16" stroke="#ffffff" strokeWidth="2.4" />
            <path d="M0,0 L24,16 M24,0 L0,16" stroke="#dc2626" strokeWidth="1" />
            <path d="M12,0 V16 M0,8 H24" stroke="#ffffff" strokeWidth="4" />
            <path d="M12,0 V16 M0,8 H24" stroke="#dc2626" strokeWidth="2.2" />
          </>
        ) : (
          <>
            <rect width="12" height="8" fill="#1e3a8a" />
            <path d="M6,0 V8 M0,4 H12" stroke="#ffffff" strokeWidth="2.2" />
            <path d="M6,0 V8 M0,4 H12" stroke="#dc2626" strokeWidth="1.2" />
            <circle cx="18" cy="4.5" r="1" fill="#ffffff" />
            <circle cx="20" cy="8.5" r="1" fill="#ffffff" />
            <circle cx="16.5" cy="11.5" r="1" fill="#ffffff" />
            <circle cx="6" cy="12" r="1.4" fill="#ffffff" />
          </>
        )}
      </svg>
    );
  }
  if (code === 'CA') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Canada">
        <rect width="6" height="16" fill="#dc2626" />
        <rect x="6" width="12" height="16" fill="#ffffff" />
        <rect x="18" width="6" height="16" fill="#dc2626" />
        <polygon points="12,3.5 14,8 12,12.5 10,8" fill="#dc2626" />
      </svg>
    );
  }
  if (code === 'KR') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="South Korea">
        <rect width="24" height="16" fill="#ffffff" />
        <circle cx="12" cy="8" r="3.8" fill="#dc2626" />
        <path d="M8.2,8 A3.8,3.8 0 0,0 15.8,8 Z" fill="#1d4ed8" />
      </svg>
    );
  }
  if (code === 'PH') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Philippines">
        <rect width="24" height="8" fill="#1d4ed8" />
        <rect y="8" width="24" height="8" fill="#dc2626" />
        <polygon points="0,0 10,8 0,16" fill="#ffffff" />
        <circle cx="3.8" cy="8" r="1.8" fill="#facc15" />
      </svg>
    );
  }
  if (code === 'NG') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Nigeria">
        <rect width="8" height="16" fill="#15803d" />
        <rect x="8" width="8" height="16" fill="#ffffff" />
        <rect x="16" width="8" height="16" fill="#15803d" />
      </svg>
    );
  }
  if (code === 'KZ') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Kazakhstan">
        <rect width="24" height="16" fill="#0284c7" />
        <circle cx="12" cy="8" r="3.4" fill="#facc15" />
      </svg>
    );
  }
  if (code === 'TH') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Thailand">
        <rect width="24" height="2.6" fill="#dc2626" />
        <rect y="2.6" width="24" height="2.6" fill="#ffffff" />
        <rect y="5.2" width="24" height="5.6" fill="#1e3a8a" />
        <rect y="10.8" width="24" height="2.6" fill="#ffffff" />
        <rect y="13.4" width="24" height="2.6" fill="#dc2626" />
      </svg>
    );
  }
  if (code === 'CU') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-label="Cuba">
        <rect width="24" height="16" fill="#1d4ed8" />
        <rect y="3.2" width="24" height="3.2" fill="#ffffff" />
        <rect y="9.6" width="24" height="3.2" fill="#ffffff" />
        <polygon points="0,0 10,8 0,16" fill="#dc2626" />
        <circle cx="3.8" cy="8" r="1.4" fill="#ffffff" />
      </svg>
    );
  }

  // Default US Flag
  return (
    <svg viewBox="0 0 24 16" className={className} aria-label="USA">
      <rect width="24" height="16" fill="#ffffff" />
      <rect y="0" width="24" height="2.3" fill="#dc2626" />
      <rect y="4.5" width="24" height="2.3" fill="#dc2626" />
      <rect y="9" width="24" height="2.3" fill="#dc2626" />
      <rect y="13.5" width="24" height="2.5" fill="#dc2626" />
      <rect width="11" height="9" fill="#1e3a8a" />
      <circle cx="3" cy="2.5" r="0.7" fill="#ffffff" />
      <circle cx="6" cy="2.5" r="0.7" fill="#ffffff" />
      <circle cx="9" cy="2.5" r="0.7" fill="#ffffff" />
      <circle cx="4.5" cy="4.8" r="0.7" fill="#ffffff" />
      <circle cx="7.5" cy="4.8" r="0.7" fill="#ffffff" />
      <circle cx="3" cy="7" r="0.7" fill="#ffffff" />
      <circle cx="6" cy="7" r="0.7" fill="#ffffff" />
      <circle cx="9" cy="7" r="0.7" fill="#ffffff" />
    </svg>
  );
};
