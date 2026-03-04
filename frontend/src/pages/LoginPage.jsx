import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useDispatch } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../store/slices/authSlice'
import { toast } from 'react-toastify'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters')
})

function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (values) => {
    const result = await dispatch(login(values))
    if (login.fulfilled.match(result)) {
      toast.success('Login successful')
      navigate(from, { replace: true })
    } else {
      toast.error(result.payload || 'Login failed')
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Sign in</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <input {...register('email')} placeholder="Email" className="w-full rounded-lg border border-brand-200 px-3 py-2" />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>
        <div>
          <input
            {...register('password')}
            type="password"
            placeholder="Password"
            className="w-full rounded-lg border border-brand-200 px-3 py-2"
          />
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>
        <button
          disabled={isSubmitting}
          type="submit"
          className="w-full rounded-lg bg-brand-700 py-2.5 font-semibold text-white disabled:opacity-50"
        >
          Login
        </button>
      </form>
      <p className="text-sm text-brand-700">
        New user?{' '}
        <Link to="/register" className="font-semibold text-brand-800">
          Create account
        </Link>
      </p>
    </div>
  )
}

export default LoginPage
