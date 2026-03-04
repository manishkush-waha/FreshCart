import { Trash2 } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'

function CartItemCard({ item, onQtyChange, onRemove }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-brand-100 bg-white p-4">
      <div className="flex items-center gap-3">
        <img
          src={item.productImage || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200'}
          alt={item.productName}
          className="h-16 w-16 rounded-lg object-cover"
        />
        <div>
          <h4 className="font-semibold text-brand-900">{item.productName}</h4>
          <p className="text-sm text-brand-700">{formatCurrency(item.price)} each</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="number"
          min="1"
          value={item.quantity}
          onChange={(event) => onQtyChange(item.id, Number(event.target.value))}
          className="w-20 rounded-lg border border-brand-200 px-2 py-1"
        />
        <p className="w-24 text-right font-semibold">{formatCurrency(item.subTotal)}</p>
        <button onClick={() => onRemove(item.id)} className="rounded-lg border border-red-200 p-2 text-red-600">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export default CartItemCard
