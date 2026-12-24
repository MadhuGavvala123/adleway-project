import React from 'react';

export default function IndustryIllustration({ industryKey }) {
  switch (industryKey) {
    case 'hospital':
      return (
        <svg viewBox="0 0 240 128" fill="none" xmlns="http://www.w3.org/2000/svg" className="industry-ill-svg">
          <rect width="240" height="128" fill="#dcece9" />
          <circle cx="196" cy="30" r="14" fill="#f7f9f8" opacity="0.85" />
          <rect x="0" y="108" width="240" height="20" fill="#b7d3ce" />
          <rect x="64" y="34" width="112" height="74" rx="4" fill="#f8fafb" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="88" y="20" width="64" height="88" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="115" y="26" width="10" height="22" rx="2" fill="#e06c58" />
          <rect x="109" y="32" width="22" height="10" rx="2" fill="#e06c58" />
          <rect x="74" y="50" width="10" height="12" rx="1.5" fill="#9cc4be" />
          <rect x="74" y="68" width="10" height="12" rx="1.5" fill="#9cc4be" />
          <rect x="156" y="50" width="10" height="12" rx="1.5" fill="#9cc4be" />
          <rect x="156" y="68" width="10" height="12" rx="1.5" fill="#9cc4be" />
          <rect x="98" y="56" width="11" height="11" rx="1.5" fill="#5e9691" />
          <rect x="114.5" y="56" width="11" height="11" rx="1.5" fill="#5e9691" />
          <rect x="131" y="56" width="11" height="11" rx="1.5" fill="#5e9691" />
          <rect x="98" y="73" width="11" height="11" rx="1.5" fill="#9cc4be" />
          <rect x="131" y="73" width="11" height="11" rx="1.5" fill="#9cc4be" />
          <rect x="111" y="88" width="18" height="20" rx="2" fill="#1e4e55" />
          <circle cx="34" cy="84" r="18" fill="#2c6e5b" />
          <rect x="31" y="96" width="6" height="14" rx="2" fill="#4f3e34" />
          <circle cx="206" cy="86" r="16" fill="#255d4c" />
          <rect x="203" y="96" width="6" height="14" rx="2" fill="#4f3e34" />
          <rect x="148" y="91" width="38" height="19" rx="3" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
          <rect x="174" y="96" width="12" height="8" rx="1" fill="#93c5fd" />
          <rect x="155" y="95" width="4" height="10" rx="0.5" fill="#e06c58" />
          <rect x="152" y="98" width="10" height="4" rx="0.5" fill="#e06c58" />
          <circle cx="158" cy="110" r="4" fill="#1f2937" />
          <circle cx="178" cy="110" r="4" fill="#1f2937" />
        </svg>
      );
    case 'it-software':
      return (
        <svg viewBox="0 0 240 128" fill="none" xmlns="http://www.w3.org/2000/svg" className="industry-ill-svg">
          <rect width="240" height="128" fill="#2a3eb1" />
          <circle cx="195" cy="28" r="38" fill="#4f64e0" opacity="0.35" />
          <rect x="0" y="106" width="240" height="22" fill="#1e2a78" />
          <rect x="74" y="34" width="102" height="62" rx="6" fill="#111827" stroke="#60a5fa" strokeWidth="1.5" />
          <rect x="82" y="42" width="86" height="46" rx="3" fill="#1e293b" />
          <rect x="90" y="50" width="30" height="4" rx="2" fill="#38bdf8" />
          <rect x="90" y="59" width="52" height="4" rx="2" fill="#818cf8" />
          <rect x="98" y="68" width="38" height="4" rx="2" fill="#34d399" />
          <rect x="98" y="77" width="26" height="4" rx="2" fill="#fbbf24" />
          <rect x="115" y="96" width="20" height="10" fill="#0f172a" />
          <rect x="100" y="104" width="50" height="4" rx="2" fill="#334155" />
          <rect x="30" y="50" width="32" height="54" rx="5" fill="#0f172a" stroke="#93c5fd" strokeWidth="1.2" />
          <rect x="34" y="56" width="24" height="38" rx="2" fill="#e0f2fe" />
          <rect x="38" y="62" width="16" height="4" rx="2" fill="#2563eb" />
          <rect x="38" y="70" width="12" height="4" rx="2" fill="#60a5fa" />
          <rect x="38" y="78" width="16" height="10" rx="2" fill="#bfdbfe" />
          <rect x="28" y="16" width="36" height="20" rx="5" fill="#93c5fd" />
          <text x="46" y="30" textAnchor="middle" fill="#1e3a8a" fontSize="11" fontWeight="700" fontFamily="monospace">&lt;/&gt;</text>
          <path d="M196 106 L192 84 H210 L206 106 Z" fill="#f59e0b" />
          <ellipse cx="201" cy="76" rx="14" ry="18" fill="#10b981" />
          <ellipse cx="192" cy="80" rx="8" ry="14" transform="rotate(-24 192 80)" fill="#34d399" />
        </svg>
      );
    case 'real-estate':
      return (
        <svg viewBox="0 0 240 128" fill="none" xmlns="http://www.w3.org/2000/svg" className="industry-ill-svg">
          <rect width="240" height="128" fill="#eee8dc" />
          <circle cx="52" cy="30" r="14" fill="#fbf9f4" />
          <rect x="0" y="106" width="240" height="22" fill="#d3d6cb" />
          <rect x="66" y="54" width="126" height="52" rx="2" fill="#faf9f6" stroke="#d4cfc4" strokeWidth="1.5" />
          <rect x="108" y="30" width="84" height="30" rx="2" fill="#ffffff" stroke="#d4cfc4" strokeWidth="1.5" />
          <rect x="104" y="27" width="92" height="5" rx="1.5" fill="#2c3531" />
          <rect x="62" y="51" width="134" height="5" rx="1.5" fill="#2c3531" />
          <rect x="120" y="40" width="24" height="11" rx="1.5" fill="#e5d3a1" />
          <rect x="154" y="40" width="26" height="11" rx="1.5" fill="#cbd5d0" />
          <rect x="78" y="66" width="28" height="22" rx="1.5" fill="#e5d3a1" />
          <rect x="116" y="68" width="20" height="38" rx="1.5" fill="#3a453f" />
          <rect x="148" y="66" width="32" height="26" rx="1.5" fill="#cbd5d0" />
          <circle cx="132" cy="87" r="1.5" fill="#e5c07b" />
          <path d="M24 106 L34 62 L44 106 Z" fill="#2f5241" />
          <path d="M44 106 L52 72 L60 106 Z" fill="#3d6954" />
          <circle cx="212" cy="90" r="15" fill="#2f5241" />
          <rect x="209" y="100" width="6" height="8" fill="#52463d" />
        </svg>
      );
    case 'restaurant':
    default:
      return (
        <svg viewBox="0 0 240 128" fill="none" xmlns="http://www.w3.org/2000/svg" className="industry-ill-svg">
          <rect width="240" height="128" fill="#6f1414" />
          <rect x="0" y="0" width="240" height="128" fill="url(#restGlow)" />
          <defs>
            <radialGradient id="restGlow" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#991b1b" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#450a0a" stopOpacity="0.95" />
            </radialGradient>
          </defs>
          <path d="M56 76 C70 36, 170 34, 188 70 C172 104, 72 108, 56 76 Z" fill="#3b7a38" stroke="#2c5d29" strokeWidth="2" />
          <path d="M58 75 Q120 68 186 70" stroke="#539e4f" strokeWidth="2" strokeLinecap="round" />
          <circle cx="120" cy="68" r="24" fill="#fefcf6" stroke="#e5e0d5" strokeWidth="1.5" />
          <circle cx="120" cy="68" r="13" fill="#f3ede0" />
          <circle cx="88" cy="54" r="11" fill="#d97706" stroke="#fef3c7" strokeWidth="1.5" />
          <circle cx="152" cy="50" r="11" fill="#b45309" stroke="#fef3c7" strokeWidth="1.5" />
          <circle cx="94" cy="86" r="10" fill="#ea580c" stroke="#fef3c7" strokeWidth="1.5" />
          <circle cx="150" cy="86" r="10" fill="#ca8a04" stroke="#fef3c7" strokeWidth="1.5" />
          <circle cx="182" cy="30" r="8" fill="#fef3c7" opacity="0.2" />
          <path d="M98 112 L106 100 L114 112 Z" fill="#f59e0b" />
          <path d="M116 112 L124 100 L132 112 Z" fill="#fbbf24" />
          <path d="M134 112 L142 100 L150 112 Z" fill="#f59e0b" />
          <rect x="28" y="42" width="14" height="44" rx="7" fill="#fef3c7" opacity="0.22" />
          <rect x="198" y="46" width="14" height="40" rx="7" fill="#fef3c7" opacity="0.22" />
        </svg>
      );
  }
}
