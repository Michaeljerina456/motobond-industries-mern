export function finiteNumber(value, label, min = 0) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > 10000000) {
    throw new Error(`${label} must be a finite number between ${min} and 10,000,000.`)
  }
  return value
}

export function nextLength(original, remaining, amount, add = false) {
  const length = finiteNumber(amount, 'Length', 0.01)
  const result = Math.round((remaining + (add ? length : -length)) * 1000) / 1000
  if (result < 0) {
    throw new Error('Cutting length exceeds the available roll length.')
  }
  if (result > original) {
    throw new Error('An adjustment cannot exceed the original roll length.')
  }
  return result
}
