const key = 'ecouam:pasaporte:v1'
export function readProgress(): Record<string,string> {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '{}')
    return Object.fromEntries(Object.entries(value).filter(([,date])=> typeof date === 'string' && Number.isFinite(Date.parse(date)))) as Record<string,string>
  } catch { return {} }
}
export function recordChallenge(id: string) {
  const current = readProgress()
  if (!current[id]) localStorage.setItem(key, JSON.stringify({...current,[id]:new Date().toISOString()}))
}
export function resetProgress() { localStorage.removeItem(key) }
