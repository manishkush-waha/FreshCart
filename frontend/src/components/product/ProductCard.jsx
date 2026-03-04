import { Heart, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/currency'

function ProductCard({ product, onAddToCart, onWishlist }) {
  const image = product.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800'

  return (
    <article className="group rounded-2xl border border-brand-100 bg-white p-3 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link to={`/products/${product.id}`}>
        <img src={image} alt={product.name} className="h-36 w-full rounded-xl object-cover" />
      </Link>
      <div className="mt-3 space-y-1">
        <p className="text-xs uppercase text-brand-600">{product.categoryName}</p>
        <h3 className="line-clamp-1 font-semibold text-brand-900">{product.name}</h3>
        <p className="text-sm text-brand-700">{product.brand || 'Generic'} • {product.unit || 'pack'}</p>
        <div className="flex items-center gap-2">
          <p className="text-lg font-bold text-brand-900">{formatCurrency(product.discountPrice || product.price)}</p>
          {product.discountPrice && <p className="text-xs text-gray-500 line-through">{formatCurrency(product.price)}</p>}
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => onAddToCart(product.id)}
          className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand-700 px-3 py-2 text-sm font-semibold text-white"
        >
          <ShoppingBag className="h-4 w-4" /> Add
        </button>
        <button onClick={() => onWishlist(product.id)} className="rounded-lg border border-brand-200 px-3 text-brand-700">
          <Heart className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}

export default ProductCard
