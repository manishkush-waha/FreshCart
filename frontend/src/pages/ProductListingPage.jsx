import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import ProductCard from '../components/product/ProductCard'
import { addToCart } from '../store/slices/cartSlice'
import { fetchCategories, fetchProducts } from '../store/slices/productSlice'
import { addWishlist } from '../store/slices/userSlice'

function ProductListingPage() {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { products, categories, pagination, status } = useSelector((state) => state.product)
  const { accessToken } = useSelector((state) => state.auth)

  const [sortBy, setSortBy] = useState('createdAt')
  const [sortDir, setSortDir] = useState('desc')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)

  const query = searchParams.get('q') || ''
  const categoryId = searchParams.get('categoryId') || ''
  const page = Number(searchParams.get('page') || 0)

  const params = useMemo(
    () => ({
      page,
      size: 20,
      sortBy,
      sortDir,
      q: query || undefined,
      categoryId: categoryId || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      inStock: inStockOnly ? true : undefined
    }),
    [page, sortBy, sortDir, query, categoryId, minPrice, maxPrice, inStockOnly]
  )

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  useEffect(() => {
    dispatch(fetchProducts(params))
  }, [dispatch, params])

  const handleAddToCart = async (productId) => {
    if (!accessToken) {
      toast.error('Please login first')
      return
    }
    const result = await dispatch(addToCart({ productId, quantity: 1 }))
    if (addToCart.fulfilled.match(result)) {
      toast.success('Added to cart')
    } else {
      toast.error(result.payload || 'Unable to add to cart')
    }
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

  const handleCategoryChange = (event) => {
    const next = new URLSearchParams(searchParams)
    if (event.target.value) {
      next.set('categoryId', event.target.value)
    } else {
      next.delete('categoryId')
    }
    next.set('page', '0')
    setSearchParams(next)
  }

  const goToPage = (nextPage) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(nextPage))
    setSearchParams(next)
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-2xl border border-brand-100 bg-white p-4 md:grid-cols-6">
        <select value={categoryId} onChange={handleCategoryChange} className="rounded-lg border border-brand-200 px-3 py-2 text-sm">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-lg border border-brand-200 px-3 py-2 text-sm">
          <option value="createdAt">Newest</option>
          <option value="price">Price</option>
          <option value="rating">Rating</option>
          <option value="name">Name</option>
        </select>

        <select value={sortDir} onChange={(event) => setSortDir(event.target.value)} className="rounded-lg border border-brand-200 px-3 py-2 text-sm">
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>

        <input
          type="number"
          placeholder="Min price"
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
          className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Max price"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
          className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
        />
        <label className="flex items-center gap-2 rounded-lg border border-brand-200 px-3 py-2 text-sm">
          <input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} />
          In stock only
        </label>
      </div>

      {status === 'loading' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-48 animate-pulse rounded-xl bg-brand-100" />
          ))}
        </div>
      ) : (
        <>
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

          <div className="flex items-center justify-center gap-3">
            <button
              disabled={page <= 0}
              onClick={() => goToPage(page - 1)}
              className="rounded-lg border border-brand-200 px-4 py-2 disabled:opacity-50"
            >
              Previous
            </button>
            <p className="text-sm text-brand-700">
              Page {pagination.page + 1} of {Math.max(1, pagination.totalPages)}
            </p>
            <button
              disabled={pagination.last}
              onClick={() => goToPage(page + 1)}
              className="rounded-lg border border-brand-200 px-4 py-2 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default ProductListingPage
