import { repository } from '../../data/repositories'
import type { Actor, Database } from '../model'
import type { CommandContext } from './context'

export const activityLogService = {
  record({ db, now, id }: CommandContext, actor: Actor | null, action: string, entityId: string) {
    return repository(db, 'activityLogs').put({ id: `LOG-${id()}`, actor, action, entityId, createdAt: now })
  },
  list(db: Database, entityId?: string) {
    return db.activityLogs.filter(log => entityId === undefined || log.entityId === entityId).sort((a, b) => b.createdAt - a.createdAt)
  },
}
