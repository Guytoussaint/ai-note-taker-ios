import Svg, { Rect } from "react-native-svg"

interface WaveformThumbnailProps {
  data: number[]
  width: number
  height: number
}

export function WaveformThumbnail({ data, width, height }: WaveformThumbnailProps) {
  const barWidth = width / data.length

  return (
    <Svg width={width} height={height}>
      {data.map((value, index) => {
        const barHeight = (value / 100) * height
        const y = (height - barHeight) / 2

        return (
          <Rect
            key={index}
            x={index * barWidth}
            y={y}
            width={Math.max(barWidth - 1, 1)}
            height={barHeight}
            fill="#007AFF"
            rx={0.5}
          />
        )
      })}
    </Svg>
  )
}
