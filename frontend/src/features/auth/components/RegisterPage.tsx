import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { apiClient } from '@/api/client'
import { ENDPOINTS } from '@/api/endpoints'
import { useAuthStore } from '@/store/authStore'
import { LoadingSpinner } from '@/shared/components/ui/LoadingSpinner'
import type { User, ApiSuccessResponse } from '@/shared/types'

interface AuthData {
  user: User
  token: string
  expires_in: number
}

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  password_confirmation: z.string(),
}).refine((d) => d.password === d.password_confirmation, {
  message: 'Passwords do not match',
  path: ['password_confirmation'],
})

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    try {
      const res = await apiClient.post<ApiSuccessResponse<AuthData>>(ENDPOINTS.AUTH.REGISTER, data)
      const { token, user, expires_in } = res.data.data
      login(token, user, expires_in)
      toast.success('Account created successfully!')
      navigate('/admin/dashboard')
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message ?? 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-neutral-50 to-primary-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 mb-4">
            <span className="text-lg font-bold text-white">CMS</span>
          </div>
          <h1 className="text-2xl font-bold text-neutral-900">Create account</h1>
          <p className="mt-1 text-sm text-neutral-500">Get started with your CMS</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div>
              <label htmlFor="name" className="label">Full name</label>
              <input id="name" type="text" {...register('name')} className="input" placeholder="John Doe" />
              {errors.name && <p className="mt-1.5 text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <input id="email" type="email" {...register('email')} className="input" placeholder="you@example.com" />
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <input id="password" type="password" {...register('password')} className="input" placeholder="••••••••" />
              {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
            </div>
            <div>
              <label htmlFor="password_confirmation" className="label">Confirm password</label>
              <input id="password_confirmation" type="password" {...register('password_confirmation')} className="input" placeholder="••••••••" />
              {errors.password_confirmation && <p className="mt-1.5 text-xs text-red-600">{errors.password_confirmation.message}</p>}
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary w-full h-11">
              {isLoading ? <LoadingSpinner size="sm" /> : 'Create account'}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-sm text-neutral-500">
          Already have an account?{' '}
          <Link to="/admin/login" className="font-medium text-primary-600 hover:text-primary-700">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
