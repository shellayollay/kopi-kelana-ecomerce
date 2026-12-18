type Mood = "happy" | "confused" | "sleepy"

type KelanaMascotProps = {
  size?: number
  className?: string
  animated?: boolean
  decorative?: boolean
  mood?: Mood
}

const Face = ({ mood }: { mood: Mood }) => {
  if (mood === "confused") {
    return (
      <>
        <path
          d="M41 63 Q47 60 54 64"
          stroke="#2B1A14"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M66 59 Q73 55 79 59"
          stroke="#2B1A14"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cx="48" cy="74" rx="4" ry="7" fill="#2B1A14" />
        <ellipse cx="72" cy="73" rx="5" ry="8" fill="#2B1A14" />
        <circle cx="50" cy="71.5" r="1.6" fill="#FFFFFF" />
        <circle cx="74" cy="70" r="1.8" fill="#FFFFFF" />
        <circle cx="37" cy="85" r="5" fill="#F2A07B" opacity="0.4" />
        <circle cx="83" cy="85" r="5" fill="#F2A07B" opacity="0.4" />
        <path
          d="M52 90 Q56 86 60 90 T68 90"
          stroke="#2B1A14"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </>
    )
  }

  if (mood === "sleepy") {
    return (
      <>
        <path
          d="M42 75 Q48 80 54 75"
          stroke="#2B1A14"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M66 75 Q72 80 78 75"
          stroke="#2B1A14"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="37" cy="85" r="5" fill="#F2A07B" opacity="0.55" />
        <circle cx="83" cy="85" r="5" fill="#F2A07B" opacity="0.55" />
        <ellipse cx="60" cy="89" rx="3" ry="2.5" fill="#2B1A14" />
      </>
    )
  }

  return (
    <>
      <ellipse cx="48" cy="74" rx="4" ry="7" fill="#2B1A14" />
      <ellipse cx="72" cy="74" rx="4" ry="7" fill="#2B1A14" />
      <circle cx="49.6" cy="71.5" r="1.6" fill="#FFFFFF" />
      <circle cx="73.6" cy="71.5" r="1.6" fill="#FFFFFF" />
      <circle cx="37" cy="85" r="5" fill="#F2A07B" opacity="0.55" />
      <circle cx="83" cy="85" r="5" fill="#F2A07B" opacity="0.55" />
      <path
        d="M53 85 Q60 93 67 85"
        stroke="#2B1A14"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </>
  )
}

const KelanaMascot = ({
  size = 96,
  className,
  animated = false,
  decorative = true,
  mood = "happy",
}: KelanaMascotProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    className={className}
    data-kelana-mascot
    style={
      animated
        ? { animation: "kelana-float 3s ease-in-out infinite" }
        : undefined
    }
    {...(decorative
      ? { "aria-hidden": true }
      : { role: "img", "aria-label": "Maskot Kopi Kelana" })}
  >
    <style>{`
      @keyframes kelana-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      @media (prefers-reduced-motion: reduce) {
        [data-kelana-mascot] { animation: none !important; }
      }
    `}</style>

    <ellipse cx="60" cy="111" rx="26" ry="4.5" fill="#3B2A24" opacity="0.12" />

    <ellipse cx="46" cy="105" rx="9" ry="5" fill="#5A3A26" />
    <ellipse cx="74" cy="105" rx="9" ry="5" fill="#5A3A26" />

    <ellipse
      cx="22"
      cy="68"
      rx="6.5"
      ry="12"
      transform="rotate(25 22 68)"
      fill="#5A3A26"
    />
    <ellipse
      cx="98"
      cy="58"
      rx="6.5"
      ry="12"
      transform="rotate(-38 98 58)"
      fill="#5A3A26"
    />

    <path
      d="M60 12 C 88 12, 100 40, 100 66 C 100 92, 84 106, 60 106 C 36 106, 20 92, 20 66 C 20 40, 32 12, 60 12 Z"
      fill="#8B5E3C"
      stroke="#3B2A24"
      strokeWidth="3"
      strokeLinejoin="round"
    />

    <path
      d="M60 14 C 70 32, 52 44, 60 58"
      stroke="#5A3A26"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M34 48 C 36 36, 43 27, 51 22"
      stroke="#C99A6B"
      strokeWidth="4"
      strokeLinecap="round"
      opacity="0.7"
    />

    <path
      d="M60 12 C 60 4, 72 0, 79 4 C 75 12, 67 14, 60 12 Z"
      fill="#6B8F4E"
      stroke="#3B2A24"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    <Face mood={mood} />
  </svg>
)

export default KelanaMascot