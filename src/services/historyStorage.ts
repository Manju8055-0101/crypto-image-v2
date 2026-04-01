import { saveHistoryEvent } from './api'

export interface HistoryEvent {
  id: string
  type: string
  status: 'success' | 'error' | 'info'
  createdAt: string
  metadata?: Record<string, unknown>
  synced?: boolean
}

const HISTORY_STORAGE_KEY = 'crypto-image-history'
const MAX_HISTORY_ITEMS = 300

function safeParseHistory(raw: string | null): HistoryEvent[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as HistoryEvent[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function readHistory(): HistoryEvent[] {
  return safeParseHistory(localStorage.getItem(HISTORY_STORAGE_KEY))
}

function writeHistory(events: HistoryEvent[]): void {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(events.slice(0, MAX_HISTORY_ITEMS)))
}

function getToken(): string | null {
  return localStorage.getItem('crypto-image-token')
}

export async function trackHistoryEvent(input: {
  type: string
  status?: 'success' | 'error' | 'info'
  metadata?: Record<string, unknown>
}): Promise<void> {
  const event: HistoryEvent = {
    id: crypto.randomUUID(),
    type: input.type,
    status: input.status ?? 'success',
    createdAt: new Date().toISOString(),
    metadata: input.metadata,
    synced: false,
  }

  const current = readHistory()
  writeHistory([event, ...current])

  const token = getToken()
  if (!token) return

  try {
    await saveHistoryEvent({
      token,
      operationType: event.type,
      status: event.status,
      payloadJson: event.metadata ? JSON.stringify(event.metadata) : undefined,
    })
    markSynced(event.id)
  } catch {
    // Keep event in local storage; user can sync later.
  }
}

function markSynced(id: string): void {
  const current = readHistory()
  const next = current.map((item) => (item.id === id ? { ...item, synced: true } : item))
  writeHistory(next)
}

export async function syncUnsyncedHistory(): Promise<void> {
  const token = getToken()
  if (!token) return

  const current = readHistory()
  for (const item of current) {
    if (item.synced) continue
    try {
      await saveHistoryEvent({
        token,
        operationType: item.type,
        status: item.status,
        payloadJson: item.metadata ? JSON.stringify(item.metadata) : undefined,
      })
      markSynced(item.id)
    } catch {
      break
    }
  }
}

