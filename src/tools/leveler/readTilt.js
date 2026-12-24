const levelZones = [
  [0, 1],
  [44, 46],
  [89, 91],
  [179, 181],
]

export function readTilt(beta) {
  const angle = Math.round(beta * 10) / 10
  const tilt = Math.abs(angle)
  return { angle, isLevel: levelZones.some(([low, high]) => tilt >= low && tilt <= high) }
}
