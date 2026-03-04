import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { addToCart } from '../store/slices/cartSlice'
import { fetchCategories, fetchProducts } from '../store/slices/productSlice'
import { addWishlist } from '../store/slices/userSlice'
import ProductCard from '../components/product/ProductCard'
import CategoryCard from '../components/product/CategoryCard'
import { useNavigate } from 'react-router-dom'

function HomePage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { products, categories } = useSelector((state) => state.product)
  const { accessToken } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(fetchCategories())
    dispatch(fetchProducts({ page: 0, size: 8, sortBy: 'createdAt', sortDir: 'desc' }))
  }, [dispatch])

  const handleAddToCart = async (productId) => {
    if (!accessToken) {
      toast.error('Please login first')
      navigate('/login')
      return
    }
    await dispatch(addToCart({ productId, quantity: 1 }))
    toast.success('Item added to cart')
  }

  const handleWishlist = async (productId) => {
    if (!accessToken) {
      toast.error('Please login first')
      return
    }
    const result = await dispatch(addWishlist(productId))
    if (addWishlist.fulfilled.match(result)) {
      toast.success('Added to wishlist')
    } else {
      toast.error(result.payload || 'Unable to add to wishlist')
    }
  }

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-800 via-brand-700 to-accent-600 p-8 text-white shadow-soft">
        <div className="max-w-2xl animate-floatIn">
          <p className="mb-2 text-sm uppercase tracking-widest text-brand-100">Grocery Delivered Fast</p>
          <h1 className="mb-3 text-3xl font-extrabold leading-tight sm:text-4xl">Fresh groceries, daily essentials, and best offers in one cart.</h1>
          <p className="mb-6 text-brand-100">Discover curated produce, dairy, snacks, and pantry goods with real-time stock and secure checkout.</p>
          <button onClick={() => navigate('/products')} className="rounded-xl bg-white px-5 py-2.5 font-semibold text-brand-800">
            Shop Now
          </button>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-brand-900">Shop by Category</h2>
          <button onClick={() => navigate('/products')} className="text-sm font-semibold text-brand-700">View all</button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onSelect={(id) => navigate(`/products?categoryId=${id}`)}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-brand-900">Trending Products</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
              onWishlist={handleWishlist}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
