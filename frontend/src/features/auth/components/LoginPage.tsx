import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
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
  email: z.string().email('Masukkan alamat email yang valid'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
})

type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    try {
      const res = await apiClient.post<ApiSuccessResponse<AuthData>>(ENDPOINTS.AUTH.LOGIN, data)
      const { token, user, expires_in } = res.data.data
      login(token, user, expires_in)
      toast.success('Selamat datang kembali!')
      navigate('/admin/dashboard')
    } catch (err: unknown) {
      const error = err as { response?: { status?: number; data?: { message?: string } } }
      if (!error.response) {
        toast.error('Tidak dapat terhubung ke server API. Pastikan backend sedang berjalan.')
      } else {
        toast.error(error.response?.data?.message ?? 'Email atau kata sandi tidak valid')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F7F5] text-[#101D35]">
      {/* Left Identity Panel */}
      <div className="lg:col-span-5 bg-[#101D35] text-[#F6F7F5] p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#A7B5C4]/25">
        <div>
          <Link to="/" className="inline-flex items-center gap-3 mb-10">
            <div className="flex h-9 w-9 items-center justify-center border border-[#B49A68] bg-[#101D35]">
              <span className="font-serif text-sm font-semibold tracking-[-0.02em] text-[#F6F7F5]">
                IJ
              </span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-base font-bold tracking-[-0.025em] text-[#F6F7F5]">
                IamJOS
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[-0.015em] text-[#A7B5C4] mt-0.5">
                Infrastruktur Ilmiah
              </span>
            </div>
          </Link>

          <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#B49A68] mb-3">
            Portal Editorial &amp; Tata Kelola
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-[-0.025em] text-[#F6F7F5]">
            Infrastruktur Terstruktur untuk Penerbitan Ilmiah.
          </h1>
          <p className="mt-4 text-sm leading-relaxed tracking-[-0.015em] text-[#A7B5C4] max-w-md">
            Akses resmi untuk mengelola halaman institusional, pengumuman ilmiah, pustaka media, dan peran tata kelola.
          </p>
        </div>

        <div className="mt-10 border-t border-[#A7B5C4]/20 pt-5 flex items-center justify-between text-xs tracking-[-0.015em] text-[#A7B5C4]">
          <Link to="/" className="hover:text-[#F6F7F5] transition-colors">
            ← Kembali ke Beranda Publik
          </Link>
          <span>Akses Berbasis Peran</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[-0.015em] text-[#3C7892] mb-1.5">
              Autentikasi
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-[-0.02em] text-[#101D35]">
              Masuk ke IamJOS
            </h2>
            <p className="mt-1.5 text-sm tracking-[-0.015em] text-slate-600">
              Masukkan kredensial institusional Anda untuk melanjutkan.
            </p>
          </div>

          <div className="border border-[#A7B5C4]/60 bg-white p-7 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5"
                >
                  Alamat Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                  placeholder="admin@cms.local"
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && (
                  <p id="email-error" className="mt-1.5 text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-700"
                  >
                    Kata Sandi
                  </label>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...register('password')}
                    className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                    placeholder="••••••••"
                    aria-describedby={errors.password ? 'password-error' : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#101D35] transition-colors"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="mt-1.5 text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 inline-flex items-center justify-center border border-[#101D35] bg-[#101D35] text-sm font-semibold tracking-[-0.015em] text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors disabled:opacity-60"
              >
                {isLoading ? <LoadingSpinner size="sm" /> : 'Masuk'}
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-sm tracking-[-0.015em] text-slate-600">
            Belum memiliki akun?{' '}
            <Link
              to="/admin/register"
              className="font-semibold text-[#3C7892] hover:text-[#101D35] transition-colors"
            >
              Daftar
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
