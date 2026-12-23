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
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Masukkan alamat email yang valid'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
  password_confirmation: z.string(),
}).refine((d) => d.password === d.password_confirmation, {
  message: 'Konfirmasi kata sandi tidak cocok',
  path: ['password_confirmation'],
})

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    try {
      const res = await apiClient.post<ApiSuccessResponse<AuthData>>(ENDPOINTS.AUTH.REGISTER, data)
      const { token, user, expires_in } = res.data.data
      login(token, user, expires_in)
      toast.success('Akun berhasil dibuat!')
      navigate('/admin/dashboard')
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message ?? 'Pendaftaran gagal')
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
            Pendaftaran Institusional
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium leading-tight tracking-[-0.025em] text-[#F6F7F5]">
            Daftar Akun Portal IamJOS.
          </h1>
          <p className="mt-4 text-sm leading-relaxed tracking-[-0.015em] text-[#A7B5C4] max-w-md">
            Akun baru otomatis memperoleh hak akses Pengamat (Viewer) hingga ditingkatkan oleh administrator institusi.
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
              Pembuatan Akun
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-[-0.02em] text-[#101D35]">
              Buat Akun
            </h2>
            <p className="mt-1.5 text-sm tracking-[-0.015em] text-slate-600">
              Lengkapi data di bawah ini untuk mendaftar.
            </p>
          </div>

          <div className="border border-[#A7B5C4]/60 bg-white p-7 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  id="name"
                  type="text"
                  {...register('name')}
                  className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                  placeholder="Dr. / Nama Lengkap"
                />
                {errors.name && <p className="mt-1.5 text-xs text-red-600">{errors.name.message}</p>}
              </div>
              <div>
                <label htmlFor="email" className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5">
                  Email Institusional
                </label>
                <input
                  id="email"
                  type="email"
                  {...register('email')}
                  className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                  placeholder="nama@institusi.ac.id"
                />
                {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
              </div>
              <div>
                <label htmlFor="password" className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                    placeholder="••••••••"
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
                {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
              </div>
              <div>
                <label htmlFor="password_confirmation" className="block text-[11px] font-bold uppercase tracking-[-0.015em] text-slate-700 mb-1.5">
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password_confirmation"
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...register('password_confirmation')}
                    className="w-full border border-[#A7B5C4] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#101D35] focus:border-[#3C7892] focus:outline-none"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#101D35] transition-colors"
                    aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi kata sandi' : 'Lihat konfirmasi kata sandi'}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password_confirmation && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.password_confirmation.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 inline-flex items-center justify-center border border-[#101D35] bg-[#101D35] text-sm font-semibold tracking-[-0.015em] text-[#F6F7F5] hover:bg-[#3C7892] hover:border-[#3C7892] transition-colors disabled:opacity-60"
              >
                {isLoading ? <LoadingSpinner size="sm" /> : 'Buat Akun'}
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-sm tracking-[-0.015em] text-slate-600">
            Sudah memiliki akun?{' '}
            <Link
              to="/admin/login"
              className="font-semibold text-[#3C7892] hover:text-[#101D35] transition-colors"
            >
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
