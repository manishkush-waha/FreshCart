import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { fetchCart } from '../store/slices/cartSlice'
import { createOrder, createPayment } from '../store/slices/orderSlice'
import { fetchProfile } from '../store/slices/userSlice'
import { formatCurrency } from '../utils/currency'

function CheckoutPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { cart } = useSelector((state) => state.cart)
  const { profile } = useSelector((state) => state.user)
  const [addressId, setAddressId] = useState('')
  const [method, setMethod] = useState('STRIPE')

  useEffect(() => {
    dispatch(fetchCart())
    dispatch(fetchProfile())
  }, [dispatch])

  useEffect(() => {
    if (profile?.addresses?.length) {
      setAddressId(String(profile.addresses[0].id))
    }
  }, [profile])

  const placeOrder = async () => {
    if (!addressId) {
      toast.error('Please add/select an address from profile')
      return
    }

    const orderResult = await dispatch(createOrder({ addressId: Number(addressId) }))
    if (createOrder.rejected.match(orderResult)) {
      toast.error(orderResult.payload || 'Order creation failed')
      return
    }

    const order = orderResult.payload
    const paymentResult = await dispatch(createPayment({ orderId: order.id, method }))

    if (createPayment.rejected.match(paymentResult)) {
      toast.error(paymentResult.payload || 'Payment initiation failed')
      return
    }

    toast.success('Order placed successfully')
    navigate('/order-success', { state: { order, payment: paymentResult.payload } })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr,1fr]">
      <section className="space-y-4 rounded-2xl border border-brand-100 bg-white p-5 shadow-soft">
        <h1 className="text-2xl font-bold text-brand-900">Checkout</h1>

        <div>
          <label className="mb-2 block text-sm font-medium text-brand-800">Delivery Address</label>
          <select value={addressId} onChange={(event) => setAddressId(event.target.value)} className="w-full rounded-lg border border-brand-200 px-3 py-2">
            {profile?.addresses?.map((address) => (
              <option key={address.id} value={address.id}>
                {address.street}, {address.city}, {address.state}, {address.zip}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-brand-800">Payment Method</label>
          <select value={method} onChange={(event) => setMethod(event.target.value)} className="w-full rounded-lg border border-brand-200 px-3 py-2">
            <option value="STRIPE">Stripe (Simulation)</option>
            <option value="RAZORPAY">Razorpay (Simulation)</option>
            <option value="COD">Cash On Delivery</option>
          </select>
        </div>
      </section>

      <section className="h-fit rounded-2xl border border-brand-100 bg-white p-5 shadow-soft">
        <h2 className="text-lg font-semibold text-brand-900">Order Summary</h2>
        <div className="mt-3 space-y-2 text-sm">
          {cart.items?.map((item) => (
            <div key={item.id} className="flex justify-between">
              <span>
                {item.productName} x {item.quantity}
              </span>
              <span>{formatCurrency(item.subTotal)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between border-t border-brand-100 pt-3 font-bold text-brand-900">
          <span>Total</span>
          <span>{formatCurrency(cart.totalAmount)}</span>
        </div>
        <button onClick={placeOrder} className="mt-4 w-full rounded-xl bg-brand-700 py-2.5 font-semibold text-white">
          Place Order
        </button>
      </section>
    </div>
  )
}

export default CheckoutPage
