/* eslint-disable @next/next/no-img-element */
export default function EventCover({ type, url }: { type: string; url?: string | null }) {
  if (url)
    return (
      <img
        src={url}
        alt=""
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    );
  const t = ["Cleanup", "Plantation", "Beach Cleanup", "Waste Collection"].includes(type)
    ? type
    : "Other";
  return (
    <svg
      viewBox="0 0 400 225"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`${type} illustration`}
    >
      {t === "Cleanup" && (
        <>
          <rect width="400" height="225" fill="#DFF3E8" />
          <circle cx="318" cy="58" r="30" fill="#FFD23F" />
          <path d="M0 150 Q70 95 150 135 T300 120 T400 140 V225 H0Z" fill="#9ED8B5" />
          <path d="M0 175 Q90 130 190 165 T400 155 V225 H0Z" fill="#4FB57F" />
          <path d="M0 198 Q100 178 200 196 T400 190 V225 H0Z" fill="#3AA5FF" />
          <path
            d="M30 208 q20 -8 40 0 M150 212 q20 -8 40 0 M280 206 q20 -8 40 0"
            stroke="#fff"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {t === "Plantation" && (
        <>
          <rect width="400" height="225" fill="#E6F5D5" />
          <circle cx="70" cy="55" r="28" fill="#FFD23F" />
          <path d="M0 160 Q120 120 240 150 T400 140 V225 H0Z" fill="#A9DC93" />
          <rect y="180" width="400" height="45" fill="#2E9E5B" />
          {[
            [110, 150, 26],
            [205, 138, 34],
            [300, 152, 28],
          ].map(([x, y, r]) => (
            <g key={x}>
              <rect x={x - 4} y={y} width="8" height="42" fill="#7A4E2D" />
              <circle cx={x} cy={y - 4} r={r} fill="#1F8A4C" />
            </g>
          ))}
          <path
            d="M355 205 v-20 M355 194 q-12 -4 -14 -14 M355 190 q12 -4 14 -14"
            stroke="#0F5F34"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {t === "Beach Cleanup" && (
        <>
          <rect width="400" height="225" fill="#D9EEFF" />
          <circle cx="322" cy="58" r="30" fill="#FFD23F" />
          <rect y="105" width="400" height="65" fill="#3AA5FF" />
          <path
            d="M0 128 q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0"
            stroke="#fff"
            strokeWidth="3"
            fill="none"
            opacity=".8"
          />
          <path d="M0 165 Q100 148 200 162 T400 158 V225 H0Z" fill="#F6E3B4" />
          <path d="M82 182 h34 l-5 26 h-24Z" fill="#FF6B4A" />
          <path d="M82 182 q17 -14 34 0" stroke="#FF6B4A" strokeWidth="3" fill="none" />
        </>
      )}
      {t === "Waste Collection" && (
        <>
          <rect width="400" height="225" fill="#FFE6DC" />
          <rect y="182" width="400" height="43" fill="#F6B9A3" />
          {[
            [88, "#0E8A45", "#0A6B35"],
            [172, "#3AA5FF", "#1F7FD1"],
            [256, "#FFD23F", "#E6B800"],
          ].map(([x, fill, dark]) => (
            <g key={String(x)}>
              <rect x={x as number} y="104" width="58" height="80" rx="6" fill={fill as string} />
              <rect x={(x as number) - 4} y="94" width="66" height="14" rx="5" fill={dark as string} />
              <path
                d={`M${(x as number) + 18} 140 l11 -16 l11 16`}
                stroke="#fff"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </>
      )}
      {t === "Other" && (
        <>
          <rect width="400" height="225" fill="#EAF6EF" />
          <circle cx="120" cy="125" r="78" fill="#C5E8D3" />
          <circle cx="292" cy="100" r="52" fill="#FFD23F" />
          <circle cx="250" cy="170" r="30" fill="#4FB57F" />
        </>
      )}
    </svg>
  );
}