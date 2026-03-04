import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  CartesianGrid
} from 'recharts'
import { fetchAdminOrders, fetchAnalytics, updateAdminOrderStatus } from '../store/slices/userSlice'
import {
  createCategory,
  createProduct,
  deleteProduct,
  deleteCategory,
  fetchCategories,
  fetchProducts
} from '../store/slices/productSlice'
import { formatCurrency } from '../utils/currency'
import { toast } from 'react-toastify'

function AdminDashboardPage() {
  const dispatch = useDispatch()
  const { analytics, adminOrders } = useSelector((state) => state.user)
  const { products, categories } = useSelector((state) => state.product)

  const [categoryName, setCategoryName] = useState('')
  const [categoryImage, setCategoryImage] = useState('')
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    stock: '',
    categoryId: '',
    brand: '',
    unit: 'pack',
    images: ''
  })

  useEffect(() => {
    dispatch(fetchAnalytics())
    dispatch(fetchAdminOrders())
    dispatch(fetchProducts({ page: 0, size: 10, sortBy: 'createdAt', sortDir: 'desc' }))
    dispatch(fetchCategories())
  }, [dispatch])

  const updateStatus = (id, status) => {
    dispatch(updateAdminOrderStatus({ id, status }))
  }

  const handleCreateCategory = async () => {
    if (!categoryName.trim()) {
      toast.error('Category name is required')
      return
    }

    const result = await dispatch(createCategory({ name: categoryName, image: categoryImage || null }))
    if (createCategory.fulfilled.match(result)) {
      toast.success('Category created')
      setCategoryName('')
      setCategoryImage('')
    } else {
      toast.error(result.payload || 'Failed to create category')
    }
  }

  const handleDeleteCategory = async (id) => {
    const result = await dispatch(deleteCategory(id))
    if (deleteCategory.fulfilled.match(result)) {
      toast.success('Category deleted')
    } else {
      toast.error(result.payload || 'Failed to delete category')
    }
  }

  const handleCreateProduct = async () => {
    if (!productForm.name || !productForm.price || !productForm.stock || !productForm.categoryId) {
      toast.error('Product name, price, stock and category are required')
      return
    }

    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: Number(productForm.price),
      discountPrice: productForm.discountPrice ? Number(productForm.discountPrice) : null,
      stock: Number(productForm.stock),
      categoryId: Number(productForm.categoryId),
      brand: productForm.brand,
      unit: productForm.unit,
      images: productForm.images
        ? productForm.images
            .split(',')
            .map((url) => url.trim())
            .filter(Boolean)
        : []
    }

    const result = await dispatch(createProduct(payload))
    if (createProduct.fulfilled.match(result)) {
      toast.success('Product created')
      setProductForm({
        name: '',
        description: '',
        price: '',
        discountPrice: '',
        stock: '',
        categoryId: '',
        brand: '',
        unit: 'pack',
        images: ''
      })
    } else {
      toast.error(result.payload || 'Failed to create product')
    }
  }

  const handleDeleteProduct = async (id) => {
    const result = await dispatch(deleteProduct(id))
    if (deleteProduct.fulfilled.match(result)) {
      toast.success('Product deleted')
    } else {
      toast.error(result.payload || 'Failed to delete product')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-brand-900">Admin Dashboard</h1>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
          <p className="text-sm text-brand-700">Total Users</p>
          <p className="text-2xl font-bold text-brand-900">{analytics?.totalUsers || 0}</p>
        </div>
        <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
          <p className="text-sm text-brand-700">Total Products</p>
          <p className="text-2xl font-bold text-brand-900">{analytics?.totalProducts || 0}</p>
        </div>
        <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
          <p className="text-sm text-brand-700">Total Orders</p>
          <p className="text-2xl font-bold text-brand-900">{analytics?.totalOrders || 0}</p>
        </div>
        <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
          <p className="text-sm text-brand-700">Revenue</p>
          <p className="text-2xl font-bold text-brand-900">{formatCurrency(analytics?.totalRevenue)}</p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
          <h2 className="mb-3 text-lg font-semibold text-brand-900">Daily Sales</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.dailySales || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#2f8646" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
          <h2 className="mb-3 text-lg font-semibold text-brand-900">Top Products</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.topProducts || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="productName" hide />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantitySold" fill="#ff7a00" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
          <h2 className="mb-3 text-lg font-semibold text-brand-900">Order Management</h2>
          <div className="space-y-3">
            {adminOrders.slice(0, 12).map((order) => (
              <div key={order.id} className="rounded-lg border border-brand-100 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-brand-900">#{order.id}</p>
                    <p className="text-xs text-brand-700">{formatCurrency(order.totalPrice)}</p>
                  </div>
                  <select
                    value={order.status}
                    onChange={(event) => updateStatus(order.id, event.target.value)}
                    className="rounded border border-brand-200 px-2 py-1 text-xs"
                  >
                    {['PENDING', 'CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
          <h2 className="mb-3 text-lg font-semibold text-brand-900">Category Management</h2>
          <div className="mb-3 flex gap-2">
            <input
              value={categoryName}
              onChange={(event) => setCategoryName(event.target.value)}
              placeholder="Category name"
              className="flex-1 rounded-lg border border-brand-200 px-3 py-2 text-sm"
            />
            <input
              value={categoryImage}
              onChange={(event) => setCategoryImage(event.target.value)}
              placeholder="Image URL"
              className="flex-1 rounded-lg border border-brand-200 px-3 py-2 text-sm"
            />
            <button onClick={handleCreateCategory} className="rounded-lg bg-brand-700 px-3 text-sm text-white">
              Add
            </button>
          </div>
          <div className="space-y-2">
            {categories.map((category) => (
              <div key={category.id} className="flex items-center justify-between rounded-lg border border-brand-100 p-2 text-sm">
                <p className="font-medium text-brand-900">{category.name}</p>
                <button onClick={() => handleDeleteCategory(category.id)} className="rounded bg-red-600 px-2 py-1 text-xs text-white">
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-brand-100 bg-white p-4 shadow-soft">
        <h2 className="mb-3 text-lg font-semibold text-brand-900">Product Management</h2>
        <div className="grid gap-2 md:grid-cols-4">
          <input
            value={productForm.name}
            onChange={(event) => setProductForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Name"
            className="rounded border border-brand-200 px-3 py-2 text-sm"
          />
          <input
            value={productForm.price}
            onChange={(event) => setProductForm((prev) => ({ ...prev, price: event.target.value }))}
            placeholder="Price"
            type="number"
            className="rounded border border-brand-200 px-3 py-2 text-sm"
          />
          <input
            value={productForm.discountPrice}
            onChange={(event) => setProductForm((prev) => ({ ...prev, discountPrice: event.target.value }))}
            placeholder="Discount Price"
            type="number"
            className="rounded border border-brand-200 px-3 py-2 text-sm"
          />
          <input
            value={productForm.stock}
            onChange={(event) => setProductForm((prev) => ({ ...prev, stock: event.target.value }))}
            placeholder="Stock"
            type="number"
            className="rounded border border-brand-200 px-3 py-2 text-sm"
          />
          <select
            value={productForm.categoryId}
            onChange={(event) => setProductForm((prev) => ({ ...prev, categoryId: event.target.value }))}
            className="rounded border border-brand-200 px-3 py-2 text-sm"
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <input
            value={productForm.brand}
            onChange={(event) => setProductForm((prev) => ({ ...prev, brand: event.target.value }))}
            placeholder="Brand"
            className="rounded border border-brand-200 px-3 py-2 text-sm"
          />
          <input
            value={productForm.unit}
            onChange={(event) => setProductForm((prev) => ({ ...prev, unit: event.target.value }))}
            placeholder="Unit (kg/litre/pack)"
            className="rounded border border-brand-200 px-3 py-2 text-sm"
          />
          <input
            value={productForm.images}
            onChange={(event) => setProductForm((prev) => ({ ...prev, images: event.target.value }))}
            placeholder="Image URLs (comma-separated)"
            className="rounded border border-brand-200 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          value={productForm.description}
          onChange={(event) => setProductForm((prev) => ({ ...prev, description: event.target.value }))}
          placeholder="Description"
          className="mt-2 w-full rounded border border-brand-200 px-3 py-2 text-sm"
          rows={3}
        />
        <button onClick={handleCreateProduct} className="mt-3 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white">
          Create Product
        </button>

        <div className="mt-4 space-y-2">
          {products.slice(0, 10).map((product) => (
            <div key={product.id} className="flex items-center justify-between rounded-lg border border-brand-100 p-2 text-sm">
              <p className="font-medium text-brand-900">{product.name}</p>
              <div className="flex items-center gap-2">
                <p className="text-brand-700">Stock: {product.stock}</p>
                <button onClick={() => handleDeleteProduct(product.id)} className="rounded bg-red-600 px-2 py-1 text-xs text-white">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default AdminDashboardPage
