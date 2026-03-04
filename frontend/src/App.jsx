import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import AuthLayout from './components/layout/AuthLayout'
import SkeletonPage from './components/common/SkeletonPage'
import PrivateRoute from './components/common/PrivateRoute'
import AdminRoute from './components/common/AdminRoute'

const HomePage = lazy(() => import('./pages/HomePage'))
const ProductListingPage = lazy(() => import('./pages/ProductListingPage'))
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const OrderSuccessPage = lazy(() => import('./pages/OrderSuccessPage'))
const UserDashboardPage = lazy(() => import('./pages/UserDashboardPage'))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))

function App() {
  return (
    <Suspense fallback={<SkeletonPage />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductListingPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<PrivateRoute><CartPage /></PrivateRoute>}/>
          <Route path="/checkout" element={<PrivateRoute><CheckoutPage /></PrivateRoute>}/>
          <Route path="/order-success" element={<PrivateRoute><OrderSuccessPage /></PrivateRoute>}/>
          <Route path="/dashboard" element={<PrivateRoute><UserDashboardPage /></PrivateRoute>}/>
          <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>}/>
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App
