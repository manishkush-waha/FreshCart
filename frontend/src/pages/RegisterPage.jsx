import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { register as registerThunk } from '../store/slices/authSlice'
import { toast } from 'react-toastify'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(8, 'Enter valid phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters')
})

function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (values) => {
    const result = await dispatch(registerThunk(values))
    if (registerThunk.fulfilled.match(result)) {
      toast.success('Registration successful')
      navigate('/')
    } else {
      toast.error(result.payload || 'Registration failed')
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-900">Create account</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <input {...register('name')} placeholder="Full name" className="w-full rounded-lg border border-brand-200 px-3 py-2" />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <input {...register('email')} placeholder="Email" className="w-full rounded-lg border border-brand-200 px-3 py-2" />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>
        <div>
          <input {...register('phone')} placeholder="Phone" className="w-full rounded-lg border border-brand-200 px-3 py-2" />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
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
          Register
        </button>
      </form>
      <p className="text-sm text-brand-700">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-800">
          Login
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage
