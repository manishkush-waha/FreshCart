import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { clearCart, fetchCart, removeCartItem, updateCartItem } from '../store/slices/cartSlice'
import CartItemCard from '../components/cart/CartItemCard'
import { formatCurrency } from '../utils/currency'
import { toast } from 'react-toastify'

function CartPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { cart } = useSelector((state) => state.cart)

  useEffect(() => {
    dispatch(fetchCart())
  }, [dispatch])

  const onQtyChange = async (id, quantity) => {
    const result = await dispatch(updateCartItem({ cartItemId: id, quantity }))
    if (updateCartItem.rejected.match(result)) {
      toast.error(result.payload || 'Unable to update quantity')
    }
  }

  const onRemove = async (id) => {
    await dispatch(removeCartItem(id))
    toast.success('Item removed')
  }

  const onClear = async () => {
    await dispatch(clearCart())
    toast.success('Cart cleared')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.8fr,1fr]">
      <section className="space-y-4">
        <h1 className="text-2xl font-bold text-brand-900">Your Cart</h1>
        {cart.items?.length === 0 ? (
          <div className="rounded-xl border border-brand-100 bg-white p-8 text-center text-brand-700">Your cart is empty.</div>
        ) : (
          cart.items.map((item) => <CartItemCard key={item.id} item={item} onQtyChange={onQtyChange} onRemove={onRemove} />)
        )}
      </section>

      <section className="h-fit rounded-2xl border border-brand-100 bg-white p-5 shadow-soft">
        <h2 className="text-lg font-semibold text-brand-900">Summary</h2>
        <div className="mt-3 space-y-2 text-sm text-brand-700">
          <div className="flex justify-between">
            <span>Items</span>
            <span>{cart.totalItems}</span>
          </div>
          <div className="flex justify-between">
            <span>Total</span>
            <span className="font-bold text-brand-900">{formatCurrency(cart.totalAmount)}</span>
          </div>
        </div>
        <button
          disabled={!cart.items?.length}
          onClick={() => navigate('/checkout')}
          className="mt-4 w-full rounded-xl bg-brand-700 py-2.5 font-semibold text-white disabled:opacity-50"
        >
          Proceed to Checkout
        </button>
        <button
          disabled={!cart.items?.length}
          onClick={onClear}
          className="mt-2 w-full rounded-xl border border-brand-200 py-2.5 font-semibold text-brand-800 disabled:opacity-50"
        >
          Clear Cart
        </button>
      </section>
    </div>
  )
}

export default CartPage
