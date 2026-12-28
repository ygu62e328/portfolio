// Adapted from Steady's image-plane measurements. Coordinates are in pixels.
const subtract = (p, q) => [p[0] - q[0], p[1] - q[1]]
const distance = (a, b) => Math.hypot(...subtract(a, b))

export function directness(path, torso) {
  if (!(torso > 0) || path.length < 5 || path.some(p =>
    !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite))) return null

  const travel = distance(path[0], path.at(-1))
  if (travel < 0.15 * torso) return null

  // Preserve both endpoints. Smooth only the interior to reduce tracking jitter.
  const smooth = path.map((point, i) => i === 0 || i === path.length - 1
    ? point
    : point.map((v, k) => (path[i-1][k] + v + path[i+1][k]) / 3))
  let length = 0
  for (let i = 1; i < smooth.length; i++) length += distance(smooth[i-1], smooth[i])
  return Math.min(100, 100 * travel / length)
}

export function measure(frames, torso, threshold = 0.5) {
  if (frames.slice(1).some(f => f.cut)) return null
  const path = frames.map(({elbow, shoulder, confidence}) =>
    elbow && shoulder && confidence >= threshold ? subtract(elbow, shoulder) : null)
  return directness(path, torso)
}
