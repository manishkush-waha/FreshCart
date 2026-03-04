import { useLocation, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { formatCurrency } from '../utils/currency'

function OrderSuccessPage() {
  const location = useLocation()
  const fallbackOrder = useSelector((state) => state.order.currentOrder)
  const fallbackPayment = useSelector((state) => state.order.currentPayment)

  const order = location.state?.order || fallbackOrder
  const payment = location.state?.payment || fallbackPayment

  if (!order) {
    return (
      <div className="rounded-2xl border border-brand-100 bg-white p-8 text-center">
        <p className="text-brand-700">No order found.</p>
        <Link to="/products" className="mt-4 inline-block rounded-lg bg-brand-700 px-4 py-2 text-white">
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-brand-100 bg-white p-8 text-center shadow-soft">
      <h1 className="text-3xl font-bold text-brand-900">Order Successful</h1>
      <p className="mt-2 text-brand-700">Your order has been placed and payment initialized.</p>
      <div className="mt-6 space-y-2 text-left">
        <p><strong>Order ID:</strong> #{order.id}</p>
        <p><strong>Status:</strong> {order.status}</p>
        <p><strong>Total:</strong> {formatCurrency(order.totalPrice)}</p>
        {payment && <p><strong>Transaction:</strong> {payment.transactionId}</p>}
      </div>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/dashboard" className="rounded-lg border border-brand-200 px-4 py-2 text-brand-900">
          Track Orders
        </Link>
        <Link to="/products" className="rounded-lg bg-brand-700 px-4 py-2 text-white">
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}

export default OrderSuccessPage
