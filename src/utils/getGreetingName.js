export function getGreetingName(displayName) {
  return displayName?.trim().split(/\s+/)[0] || 'cliente'
}
