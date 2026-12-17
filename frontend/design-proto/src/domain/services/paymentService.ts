import { t } from '../../i18n/id'
import { repository } from '../../data/repositories'
import { DomainError, methods, type Actor, type Database, type PaymentMethod, type Transaction } from '../model'
import { activityLogService } from './activityLogService'
import { authorizeCustomer, billingRoles, type CommandContext } from './context'

export const paymentService = {
  status(db: Database, orderId: string): 'Paid' | 'Failed' | 'Unpaid' {
    const attempts = db.transactions.filter(tx => tx.orderId === orderId)
    return attempts.some(tx => tx.status === 'Paid') ? 'Paid' : attempts.length ? 'Failed' : 'Unpaid'
  },
  simulate(ctx: CommandContext, actor: Actor, orderId: string, method: PaymentMethod, outcome: 'Paid' | 'Failed' = 'Paid') {
    const order = repository(ctx.db, 'orders').find(orderId)
    if (!order) throw new DomainError('not-found', t('order_not_found'))
    authorizeCustomer(ctx.db, actor, order.customerId, billingRoles)
    if (!methods.includes(method) || (outcome !== 'Paid' && outcome !== 'Failed')) throw new DomainError('invalid', t('choose_a_valid_simulated_payment_method_and'))
    if (order.status === 'Cancelled') throw new DomainError('transition', t('a_cancelled_order_cannot_be_paid'))
    if (paymentService.status(ctx.db, orderId) === 'Paid') throw new DomainError('conflict', t('this_order_is_already_paid'))
    const tx: Transaction = { id: `TX-${ctx.id()}`, orderId, method, amount: order.total, status: outcome, createdAt: ctx.now, simulated: true }
    repository(ctx.db, 'transactions').put(tx)
    activityLogService.record(ctx, actor, `payment.${outcome.toLowerCase()}`, orderId)
    return tx
  },
}
