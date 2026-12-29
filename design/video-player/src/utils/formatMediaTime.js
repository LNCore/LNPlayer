export function formatMediaTime(value) {
  const numeric = Number(value)
  const seconds = Number.isFinite(numeric) ? Math.max(0, Math.floor(numeric)) : 0
  if (seconds === 0) return '00:00'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainder = seconds % 60
  const parts = [minutes, remainder].map(value => String(value).padStart(2, '0'))

  return hours
    ? [hours, ...parts].map(value => String(value).padStart(2, '0')).join(':')
    : parts.join(':')
}
