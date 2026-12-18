const SEGMENTS = 24
const SEGMENT_WIDTH = 50
const WIDTH = SEGMENTS * SEGMENT_WIDTH

const linePath = [
  "M0 12",
  `Q${SEGMENT_WIDTH / 2} 0 ${SEGMENT_WIDTH} 12`,
  ...Array.from(
    { length: SEGMENTS - 1 },
    (_, i) => `T${(i + 2) * SEGMENT_WIDTH} 12`
  ),
].join(" ")

const fillPath = `${linePath} V0 H0 Z`

type WaveEdgeProps = {
  className?: string
  fillClass?: string
  lineClass?: string
}

const WaveEdge = ({
  className,
  fillClass = "text-kelana-ivory",
  lineClass = "text-kelana-ink/30",
}: WaveEdgeProps) => (
  <svg
    viewBox={`0 0 ${WIDTH} 24`}
    preserveAspectRatio="none"
    className={className}
    aria-hidden
    fill="none"
  >
    <path
      d={fillPath}
      fill="currentColor"
      stroke="none"
      className={fillClass}
    />
    <path
      d={linePath}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      className={lineClass}
    />
  </svg>
)

export default WaveEdge