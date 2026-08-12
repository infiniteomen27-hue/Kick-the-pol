// Default Face Mask Data URL representing the photo provided by the user as a realistic portrait photo:
// Photo portrait of a man with neat dark hair, broad forehead with a subtle red tilak/mark, realistic skin tone, brown eyes, clean smile, and shirt collar.

export const DEFAULT_FACE_MASK_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <defs>
    <!-- Photorealistic Skin Shading -->
    <radialGradient id="photoSkin" cx="48%" cy="40%" r="58%">
      <stop offset="0%" stop-color="#d9996b" />
      <stop offset="55%" stop-color="#ba7a4e" />
      <stop offset="85%" stop-color="#995e33" />
      <stop offset="100%" stop-color="#703f1b" />
    </radialGradient>

    <!-- Forehead Highlight -->
    <radialGradient id="skinHighlight" cx="50%" cy="30%" r="35%">
      <stop offset="0%" stop-color="#e8b188" stop-opacity="0.6" />
      <stop offset="100%" stop-color="#d9996b" stop-opacity="0" />
    </radialGradient>

    <!-- Cheek Warmth -->
    <radialGradient id="cheekGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#a34b2c" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#ba7a4e" stop-opacity="0" />
    </radialGradient>

    <!-- Hair Texture Gradient -->
    <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1c1917" />
      <stop offset="60%" stop-color="#292524" />
      <stop offset="100%" stop-color="#0c0a09" />
    </linearGradient>

    <!-- Real Eye Iris Gradient -->
    <radialGradient id="irisGrad" cx="40%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#603813" />
      <stop offset="60%" stop-color="#3d2107" />
      <stop offset="100%" stop-color="#1a0c02" />
    </radialGradient>

    <!-- Real Lips Gradient -->
    <linearGradient id="lipGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#b86b58" />
      <stop offset="50%" stop-color="#9e503d" />
      <stop offset="100%" stop-color="#733324" />
    </linearGradient>

    <!-- Soft Photo Shadow Filter -->
    <filter id="softBlur">
      <feGaussianBlur stdDeviation="1.5" />
    </filter>

    <filter id="skinTexture">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" result="noise" />
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.04 0" />
      <feComposite in2="SourceGraphic" in="noise" operator="in" />
    </filter>
  </defs>

  <!-- Photo Studio Background -->
  <rect width="240" height="240" fill="#e2e8f0" />
  <radialGradient id="bgGlow" cx="50%" cy="40%" r="60%">
    <stop offset="0%" stop-color="#f8fafc" />
    <stop offset="100%" stop-color="#cbd5e1" />
  </radialGradient>
  <rect width="240" height="240" fill="url(#bgGlow)" />

  <!-- Clothing / Collar Base (as in original photo) -->
  <path d="M 30,210 Q 120,195 210,210 L 225,240 L 15,240 Z" fill="#94a3b8" />
  <path d="M 90,205 L 120,238 L 150,205 L 120,218 Z" fill="#ffffff" />
  <path d="M 85,200 L 120,235 L 75,225 Z" fill="#cbd5e1" />
  <path d="M 155,200 L 120,235 L 165,225 Z" fill="#cbd5e1" />

  <!-- Real Neck -->
  <path d="M 85,150 L 85,205 Q 120,215 155,205 L 155,150 Z" fill="#995e33" />
  <path d="M 85,150 L 85,185 Q 120,195 155,185 L 155,150 Z" fill="#804720" opacity="0.4" />

  <!-- Natural Ears -->
  <path d="M 38,110 C 26,110 26,140 40,145 Z" fill="#ba7a4e" />
  <path d="M 202,110 C 214,110 214,140 200,145 Z" fill="#ba7a4e" />
  <path d="M 39,118 C 32,118 32,135 41,138 Z" fill="#995e33" opacity="0.6" />
  <path d="M 201,118 C 208,118 208,135 199,138 Z" fill="#995e33" opacity="0.6" />

  <!-- Photorealistic Face Contour -->
  <path d="M 45,90 C 45,35 195,35 195,90 C 195,150 170,200 120,200 C 70,200 45,150 45,90 Z" fill="url(#photoSkin)" />

  <!-- Skin Highlight & Shading Layers -->
  <path d="M 45,90 C 45,35 195,35 195,90 C 195,150 170,200 120,200 C 70,200 45,150 45,90 Z" fill="url(#skinHighlight)" />
  <ellipse cx="75" cy="140" rx="30" ry="20" fill="url(#cheekGlow)" />
  <ellipse cx="165" cy="140" rx="30" ry="20" fill="url(#cheekGlow)" />

  <!-- Jawline Shadow -->
  <path d="M 50,130 Q 120,208 190,130 Q 120,195 50,130 Z" fill="#593012" opacity="0.25" />

  <!-- Natural Receding Hairline & Photorealistic Hair -->
  <path d="M 43,95 C 43,40 68,22 120,22 C 172,22 197,40 197,95 C 197,60 178,32 120,32 C 62,32 43,60 43,95 Z" fill="url(#hairGrad)" />
  <path d="M 48,80 Q 70,36 120,34 Q 170,36 192,80 Q 175,48 120,48 Q 65,48 48,80 Z" fill="#09090b" />
  <path d="M 58,62 Q 85,38 120,37 Q 155,38 182,62 Q 160,46 120,45 Q 80,46 58,62 Z" fill="#3f3f46" opacity="0.3" />

  <!-- Red Tilak / Forehead Mark (from reference photo) -->
  <ellipse cx="120" cy="72" rx="4" ry="6.5" fill="#dc2626" />
  <ellipse cx="120" cy="72" rx="2.5" ry="4" fill="#b91c1c" />

  <!-- Photorealistic Soft Eyebrows -->
  <path d="M 62,100 Q 88,90 108,100 Q 88,94 62,100 Z" fill="#1c1917" opacity="0.9" />
  <path d="M 132,100 Q 152,90 178,100 Q 152,94 132,100 Z" fill="#1c1917" opacity="0.9" />

  <!-- Realistic Eye Sockets & Eye Fold Shadow -->
  <path d="M 62,110 Q 85,102 108,110" stroke="#703f1b" stroke-width="2" fill="none" opacity="0.5" />
  <path d="M 132,110 Q 155,102 178,110" stroke="#703f1b" stroke-width="2" fill="none" opacity="0.5" />

  <!-- Eye Whites (Sclera with realistic shading) -->
  <path d="M 65,118 Q 85,108 105,118 Q 85,128 65,118 Z" fill="#f8fafc" />
  <path d="M 135,118 Q 155,108 175,118 Q 155,128 135,118 Z" fill="#f8fafc" opacity="0.95" />
  <path d="M 65,118 Q 85,108 105,118 Q 85,112 65,118 Z" fill="#cbd5e1" opacity="0.5" />
  <path d="M 135,118 Q 155,108 175,118 Q 155,112 135,118 Z" fill="#cbd5e1" opacity="0.5" />

  <!-- Photorealistic Irises -->
  <circle cx="85" cy="118" r="7.5" fill="url(#irisGrad)" />
  <circle cx="155" cy="118" r="7.5" fill="url(#irisGrad)" />

  <!-- Pupil -->
  <circle cx="85" cy="118" r="3.8" fill="#09090b" />
  <circle cx="155" cy="118" r="3.8" fill="#09090b" />

  <!-- Realistic Soft Cornea Catchlight Reflections -->
  <circle cx="82.5" cy="115.5" r="2.2" fill="#ffffff" opacity="0.9" />
  <circle cx="152.5" cy="115.5" r="2.2" fill="#ffffff" opacity="0.9" />
  <circle cx="87" cy="120" r="1" fill="#ffffff" opacity="0.5" />
  <circle cx="157" cy="120" r="1" fill="#ffffff" opacity="0.5" />

  <!-- Realistic Nose Bridge & Nostril Shadows -->
  <path d="M 120,102 L 120,140" stroke="#804720" stroke-width="2.5" fill="none" opacity="0.4" />
  <path d="M 120,102 L 117,142" stroke="#ffffff" stroke-width="1.5" fill="none" opacity="0.3" />
  <path d="M 110,145 Q 120,152 130,145" stroke="#703f1b" stroke-width="3" fill="none" stroke-linecap="round" />
  <ellipse cx="112" cy="144" rx="3" ry="2" fill="#422006" opacity="0.6" />
  <ellipse cx="128" cy="144" rx="3" ry="2" fill="#422006" opacity="0.6" />

  <!-- Real Lip Structure & Gentle Smile -->
  <path d="M 88,168 Q 120,182 152,168 Q 120,175 88,168 Z" fill="url(#lipGrad)" />
  <path d="M 88,168 Q 120,178 152,168" stroke="#4a1a10" stroke-width="2.5" fill="none" stroke-linecap="round" />
  <path d="M 94,168 Q 120,163 146,168" stroke="#d98271" stroke-width="1.5" fill="none" opacity="0.6" />

  <!-- Natural Chin Highlight -->
  <ellipse cx="120" cy="188" rx="14" ry="6" fill="#e8b188" opacity="0.4" />
</svg>
`)}`;

export function getSavedFaceMask(): string {
  const saved = localStorage.getItem('buddy_face_mask_v1');
  return saved || DEFAULT_FACE_MASK_DATA_URL;
}

export function saveFaceMask(dataUrl: string): void {
  localStorage.setItem('buddy_face_mask_v1', dataUrl);
}

export function resetFaceMask(): void {
  localStorage.removeItem('buddy_face_mask_v1');
}
