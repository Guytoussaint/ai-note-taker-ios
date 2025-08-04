"use client"

import { useState, useEffect } from "react"
import { View } from "react-native"
import Svg, { Rect } from "react-native-svg"

interface WaveformVisualizerProps {
  isActive: boolean
  width?: number
  height?: number
}

export function WaveformVisualizer({ isActive, width = 300, height = 120 }: WaveformVisualizerProps) {
  const [waveformData, setWaveformData] = useState<number[]>(Array.from({ length: 60 }, () => Math.random() * 100))

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isActive) {
      interval = setInterval(() => {
        setWaveformData((prev) => [...prev.slice(1), Math.random() * 100])
      }, 100)
    }
    return () => clearInterval(interval)
  }, [isActive])

  const barWidth = 4
  const barSpacing = 2

  return (
    <View style={{ alignItems: "center", justifyContent: "center", height }}>
      <Svg width={width} height={height}>
        {waveformData.map((value, index) => {
          const barHeight = Math.max((value / 100) * (height - 20), 4)
          const y = (height - barHeight) / 2
          const opacity = isActive ? 1 - (index / waveformData.length) * 0.7 : 0.3

          return (
            <Rect
              key={index}
              x={index * (barWidth + barSpacing)}
              y={y}
              width={barWidth}
              height={barHeight}
              fill="white"
              fillOpacity={opacity}
              rx={2}
            />
          )
        })}
      </Svg>
    </View>
  )
}
