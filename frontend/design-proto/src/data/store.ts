import { DomainError } from '../domain/model'
import type { CommandContext } from '../domain/services/context'
import { createStorage, STORAGE_KEY, type StorageSnapshot } from './storage'

export function createStore(storage: ReturnType<typeof createStorage>, clock = Date.now, makeId = () => crypto.randomUUID()) {
  let snapshot: StorageSnapshot | undefined
  const listeners = new Set<() => void>()
  function publish(next: StorageSnapshot) {
    snapshot = next
    listeners.forEach(listener => listener())
  }
  return {
    getSnapshot: () => snapshot ??= storage.load(),
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    refresh() { publish(storage.load()) },
    execute<T>(command: (context: CommandContext) => T): T {
      const latest = storage.load()
      if (latest.notice) {
        publish(latest)
        throw new DomainError('storage', latest.notice.message)
      }
      const db = structuredClone(latest.data)
      const result = command({ db, now: clock(), id: makeId })
      storage.write(db)
      publish({ data: db, notice: null })
      return structuredClone(result)
    },
    reset() { publish({ data: storage.reset(), notice: null }) },
  }
}

export const restaurantStore = createStore(createStorage(() => window.localStorage))
if (typeof window !== 'undefined') {
  const sync = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) restaurantStore.refresh()
  }
  window.addEventListener('storage', sync)
  import.meta.hot?.dispose(() => window.removeEventListener('storage', sync))
}
