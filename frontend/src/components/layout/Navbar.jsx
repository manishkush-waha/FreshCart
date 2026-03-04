import { ShoppingCart, UserRound, Heart, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../store/slices/authSlice'
import { useState } from 'react'

function Navbar() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [query, setQuery] = useState('')

  const { user } = useSelector((state) => state.auth)
  const cartItems = useSelector((state) => state.cart.cart.totalItems)

  const handleSearch = (event) => {
    event.preventDefault()
    navigate(`/products?q=${encodeURIComponent(query)}`)
  }

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="text-xl font-extrabold tracking-tight text-brand-800">
          FreshCart
        </Link>

        <form onSubmit={handleSearch} className="hidden flex-1 md:flex">
          <div className="flex w-full items-center rounded-xl border border-brand-200 bg-brand-50 px-3 py-2">
            <Search className="h-4 w-4 text-brand-700" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search groceries, brands, products"
              className="w-full bg-transparent px-2 text-sm outline-none"
            />
          </div>
        </form>

        <nav className="flex items-center gap-3">
          <Link to="/products" className="hidden text-sm font-medium text-brand-800 sm:block">
            Products
          </Link>
          <Link to="/cart" className="relative rounded-lg p-2 hover:bg-brand-50">
            <ShoppingCart className="h-5 w-5" />
            {cartItems > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-accent-500 px-1.5 text-xs text-white">{cartItems}</span>
            )}
          </Link>
          <Link to="/dashboard" className="rounded-lg p-2 hover:bg-brand-50">
            <UserRound className="h-5 w-5" />
          </Link>
          <Link to="/dashboard#wishlist" className="rounded-lg p-2 hover:bg-brand-50">
            <Heart className="h-5 w-5" />
          </Link>
          {user ? (
            <button onClick={handleLogout} className="rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-semibold text-white">
              Logout
            </button>
          ) : (
            <Link to="/login" className="rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-semibold text-white">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
