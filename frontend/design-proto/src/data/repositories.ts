import type { Database, EntityKey } from '../domain/model'

export type Entity<K extends EntityKey> = Database[K][number]

export function repository<K extends EntityKey>(db: Database, key: K) {
  const records = db[key] as Entity<K>[]
  return {
    list: (): readonly Entity<K>[] => records,
    find: (id: string) => records.find(record => record.id === id),
    put(record: Entity<K>) {
      const index = records.findIndex(current => current.id === record.id)
      if (index === -1) records.push(record)
      else records[index] = record
      return record
    },
    remove(id: string) {
      const index = records.findIndex(record => record.id === id)
      if (index === -1) return false
      records.splice(index, 1)
      return true
    },
  }
}
