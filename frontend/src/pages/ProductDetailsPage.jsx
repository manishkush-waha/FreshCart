import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { addToCart } from '../store/slices/cartSlice'
import {
  createReview,
  deleteReview,
  fetchProductById,
  fetchRelatedProducts,
  fetchReviews
} from '../store/slices/productSlice'
import { addWishlist } from '../store/slices/userSlice'
import ProductCard from '../components/product/ProductCard'
import { formatCurrency } from '../utils/currency'

function ProductDetailsPage() {
  const dispatch = useDispatch()
  const { id } = useParams()
  const { selectedProduct, relatedProducts, reviews } = useSelector((state) => state.product)
  const { user, accessToken } = useSelector((state) => state.auth)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  useEffect(() => {
    dispatch(fetchProductById(id))
    dispatch(fetchRelatedProducts(id))
    dispatch(fetchReviews(id))
  }, [dispatch, id])

  if (!selectedProduct) {
    return <div className="h-64 animate-pulse rounded-xl bg-brand-100" />
  }

  const handleAdd = async (productId) => {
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

  const handleReviewSubmit = async () => {
    if (!accessToken) {
      toast.error('Please login first')
      return
    }
    const result = await dispatch(createReview({ productId: Number(id), rating, comment }))
    if (createReview.fulfilled.match(result)) {
      toast.success('Review submitted')
      setComment('')
      dispatch(fetchProductById(id))
    } else {
      toast.error(result.payload || 'Unable to submit review')
    }
  }

  const handleDeleteReview = async (reviewId) => {
    const result = await dispatch(deleteReview(reviewId))
    if (deleteReview.fulfilled.match(result)) {
      toast.success('Review deleted')
      dispatch(fetchProductById(id))
    } else {
      toast.error(result.payload || 'Unable to delete review')
    }
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 rounded-2xl border border-brand-100 bg-white p-5 md:grid-cols-2">
        <img
          src={selectedProduct.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000'}
          alt={selectedProduct.name}
          className="h-80 w-full rounded-xl object-cover"
        />

        <div className="space-y-3">
          <p className="text-xs uppercase text-brand-600">{selectedProduct.categoryName}</p>
          <h1 className="text-3xl font-bold text-brand-900">{selectedProduct.name}</h1>
          <p className="text-sm text-brand-700">{selectedProduct.description}</p>
          <p className="text-sm text-brand-700">Brand: {selectedProduct.brand || 'Generic'}</p>
          <p className="text-sm text-brand-700">Unit: {selectedProduct.unit || 'pack'}</p>
          <p className="text-sm text-brand-700">Rating: {selectedProduct.rating?.toFixed(1) || '0.0'} / 5</p>
          <p className="text-2xl font-bold text-brand-900">{formatCurrency(selectedProduct.discountPrice || selectedProduct.price)}</p>
          <button onClick={() => handleAdd(selectedProduct.id)} className="rounded-xl bg-brand-700 px-5 py-2.5 text-white">
            Add to Cart
          </button>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-brand-900">Related Products</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAdd}
              onWishlist={handleWishlist}
            />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-brand-100 bg-white p-5 shadow-soft">
        <h2 className="mb-3 text-xl font-bold text-brand-900">Reviews</h2>
        <div className="mb-4 grid gap-3 md:grid-cols-[120px,1fr,auto]">
          <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="rounded-lg border border-brand-200 px-3 py-2">
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} star
              </option>
            ))}
          </select>
          <input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Write your review"
            className="rounded-lg border border-brand-200 px-3 py-2"
          />
          <button onClick={handleReviewSubmit} className="rounded-lg bg-brand-700 px-4 py-2 text-white">
            Submit
          </button>
        </div>

        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-lg border border-brand-100 p-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-brand-900">{review.userName}</p>
                <p className="text-sm text-brand-700">{review.rating}/5</p>
              </div>
              <p className="mt-1 text-sm text-brand-700">{review.comment}</p>
              {user?.userId === review.userId && (
                <button
                  onClick={() => handleDeleteReview(review.id)}
                  className="mt-2 rounded bg-red-600 px-2 py-1 text-xs text-white"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default ProductDetailsPage
