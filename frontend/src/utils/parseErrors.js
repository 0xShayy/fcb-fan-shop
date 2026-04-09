export function parseErrors(raw) {
  const errors = {}
  const parts = raw.split(';')
  parts.forEach(part => {
    const [key, ...rest] = part.split(':')
    const trimmedKey = key.trim()
    const message = rest.join(':').trim()
    if (trimmedKey && message) {
      errors[trimmedKey] = message
    }
  })
  return errors
}
