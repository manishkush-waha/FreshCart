import { formatCurrency } from '../../utils/currency'

function OrderCard({ order, onCancel }) {
  return (
    <article className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-brand-700">Order #{order.id}</p>
          <h4 className="font-semibold text-brand-900">{order.status}</h4>
          <p className="text-xs text-gray-500">Payment: {order.paymentStatus}</p>
        </div>
        <p className="text-lg font-bold text-brand-900">{formatCurrency(order.totalPrice)}</p>
      </div>
      <div className="mt-3 space-y-2 text-sm text-brand-800">
        {order.items?.map((item) => (
          <p key={item.id}>
            {item.productName} x {item.quantity}
          </p>
        ))}
      </div>
      {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
        <button onClick={() => onCancel(order.id)} className="mt-4 rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white">
          Cancel Order
        </button>
      )}
    </article>
  )
}

export default OrderCard
