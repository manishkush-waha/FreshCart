import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import Sidebar from '../components/layout/Sidebar'
import OrderCard from '../components/order/OrderCard'
import {
  fetchProfile,
  fetchWishlist,
  removeWishlist,
  updateProfile
} from '../store/slices/userSlice'
import { cancelOrder, fetchUserOrders } from '../store/slices/orderSlice'
import { addToCart } from '../store/slices/cartSlice'
import { formatCurrency } from '../utils/currency'

const tabs = [
  { key: 'profile', label: 'Profile' },
  { key: 'orders', label: 'Orders' },
  { key: 'wishlist', label: 'Wishlist' }
]

function UserDashboardPage() {
  const dispatch = useDispatch()
  const { profile, wishlist } = useSelector((state) => state.user)
  const { orders } = useSelector((state) => state.order)
  const [active, setActive] = useState('profile')
  const [form, setForm] = useState({ name: '', phone: '' })
  const [addressForm, setAddressForm] = useState({
    street: '',
    city: '',
    state: '',
    zip: '',
    country: ''
  })

  useEffect(() => {
    dispatch(fetchProfile())
    dispatch(fetchUserOrders())
    dispatch(fetchWishlist())
  }, [dispatch])

  useEffect(() => {
    if (profile) {
      setForm({ name: profile.name || '', phone: profile.phone || '' })
      const primaryAddress = profile.addresses?.[0]
      if (primaryAddress) {
        setAddressForm({
          street: primaryAddress.street || '',
          city: primaryAddress.city || '',
          state: primaryAddress.state || '',
          zip: primaryAddress.zip || '',
          country: primaryAddress.country || ''
        })
      }
    }
  }, [profile])

  const saveProfile = async () => {
    const hasAddress = Object.values(addressForm).every((value) => value?.trim())
    const payload = {
      name: form.name,
      phone: form.phone,
      addresses: hasAddress ? [addressForm] : []
    }

    const result = await dispatch(updateProfile(payload))
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated')
    } else {
      toast.error(result.payload || 'Unable to update profile')
    }
  }

  const onCancelOrder = async (id) => {
    const result = await dispatch(cancelOrder(id))
    if (cancelOrder.fulfilled.match(result)) {
      toast.success('Order cancelled')
      dispatch(fetchUserOrders())
    } else {
      toast.error(result.payload || 'Unable to cancel order')
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[220px,1fr]">
      <Sidebar items={tabs} current={active} onChange={setActive} />

      <section className="space-y-4 rounded-2xl border border-brand-100 bg-white p-5 shadow-soft">
        {active === 'profile' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-brand-900">My Profile</h1>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Name"
                className="rounded-lg border border-brand-200 px-3 py-2"
              />
              <input
                value={form.phone}
                onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                placeholder="Phone"
                className="rounded-lg border border-brand-200 px-3 py-2"
              />
            </div>
            <button onClick={saveProfile} className="rounded-lg bg-brand-700 px-4 py-2 text-white">Save Profile</button>

            <div>
              <h2 className="mb-2 text-sm font-semibold text-brand-700">Addresses</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  value={addressForm.street}
                  onChange={(event) => setAddressForm((prev) => ({ ...prev, street: event.target.value }))}
                  placeholder="Street"
                  className="rounded-lg border border-brand-200 px-3 py-2"
                />
                <input
                  value={addressForm.city}
                  onChange={(event) => setAddressForm((prev) => ({ ...prev, city: event.target.value }))}
                  placeholder="City"
                  className="rounded-lg border border-brand-200 px-3 py-2"
                />
                <input
                  value={addressForm.state}
                  onChange={(event) => setAddressForm((prev) => ({ ...prev, state: event.target.value }))}
                  placeholder="State"
                  className="rounded-lg border border-brand-200 px-3 py-2"
                />
                <input
                  value={addressForm.zip}
                  onChange={(event) => setAddressForm((prev) => ({ ...prev, zip: event.target.value }))}
                  placeholder="ZIP"
                  className="rounded-lg border border-brand-200 px-3 py-2"
                />
                <input
                  value={addressForm.country}
                  onChange={(event) => setAddressForm((prev) => ({ ...prev, country: event.target.value }))}
                  placeholder="Country"
                  className="rounded-lg border border-brand-200 px-3 py-2"
                />
              </div>
            </div>
          </div>
        )}

        {active === 'orders' && (
          <div className="space-y-3">
            <h1 className="text-2xl font-bold text-brand-900">My Orders</h1>
            {orders.length === 0 ? (
              <p className="text-brand-700">No orders yet.</p>
            ) : (
              orders.map((order) => <OrderCard key={order.id} order={order} onCancel={onCancelOrder} />)
            )}
          </div>
        )}

        {active === 'wishlist' && (
          <div id="wishlist" className="space-y-3">
            <h1 className="text-2xl font-bold text-brand-900">Wishlist</h1>
            {wishlist.length === 0 ? (
              <p className="text-brand-700">No items in wishlist.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {wishlist.map((item) => (
                  <div key={item.id} className="rounded-xl border border-brand-100 p-3">
                    <p className="font-semibold text-brand-900">{item.productName}</p>
                    <p className="text-sm text-brand-700">{formatCurrency(item.discountPrice || item.price)}</p>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => dispatch(addToCart({ productId: item.productId, quantity: 1 }))}
                        className="rounded-lg border border-brand-200 px-3 py-1 text-sm"
                      >
                        Add to cart
                      </button>
                      <button
                        onClick={() => dispatch(removeWishlist(item.id))}
                        className="rounded-lg bg-red-600 px-3 py-1 text-sm text-white"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

export default UserDashboardPage
