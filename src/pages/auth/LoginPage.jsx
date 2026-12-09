import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowRight,
  FiBriefcase,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiMapPin,
  FiShield,
  FiUserPlus,
  FiUsers,
} from 'react-icons/fi'
import Logo from '@/components/common/Logo'
import { clearError, loginOwner, selectAuth } from '@/features/auth/authSlice'

const DEMO_CREDENTIALS = {
  email: 'owner@sedap.uz',
  password: 'owner123',
}

const features = [
  {
    icon: FiUserPlus,
    text: "Yangi xodim qo'shish va kerak bo'lsa o'chirish",
  },
  {
    icon: FiMapPin,
    text: 'Barcha filiallarni yagona boshqaruv panelida kuzatish',
  },
  {
    icon: FiBriefcase,
    text: "Har bir filial bo'yicha sotuv va tushumni ko'rish",
  },
]

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { status, error } = useSelector(selectAuth)

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)

  const loading = status === 'loading'

  useEffect(() => {
    return () => {
      dispatch(clearError())
    }
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value } = event.target
    if (error) dispatch(clearError())
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const fillDemo = () => {
    setForm(DEMO_CREDENTIALS)
    dispatch(clearError())
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const result = await dispatch(loginOwner(form)).unwrap()
      toast.success(`Xush kelibsiz, ${result.user.fullName.split(' ')[0]}!`)
      navigate('/', { replace: true })
    } catch (message) {
      toast.error(message)
    }
  }

  return (
    <main className="min-h-screen bg-base-100 lg:grid lg:grid-cols-[1fr_1.05fr]">
      <section className="flex min-h-screen flex-col justify-center px-5 py-10 sm:px-8 lg:min-h-0 lg:px-12 xl:px-20">
        <div className="mx-auto w-full max-w-md animate-soft-rise">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <div className="hidden lg:block">
            <Logo />
          </div>

          <p className="mt-10 text-[11px] font-extrabold uppercase tracking-[0.22em] text-primary">
            Owner kirishi
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Boshqaruv paneli
          </h2>
          <p className="mt-2 text-sm text-base-content/55">
            Xodimlarni boshqarish va barcha filiallar sotuvini kuzatish uchun
            owner hisobingiz bilan kiring.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-bold text-base-content/60"
              >
                Email
              </label>
              <label className="input flex w-full items-center gap-2.5">
                <FiMail className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="owner@sedap.uz"
                  autoComplete="email"
                  className="grow text-sm"
                  required
                />
              </label>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold text-base-content/60"
              >
                Parol
              </label>
              <label className="input flex w-full items-center gap-2.5 pr-1.5">
                <FiLock className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="grow text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="btn btn-circle btn-ghost btn-xs text-base-content/40"
                  aria-label={
                    showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"
                  }
                >
                  {showPassword ? (
                    <FiEyeOff className="size-4" />
                  ) : (
                    <FiEye className="size-4" />
                  )}
                </button>
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-field border border-error/20 bg-error/10 px-3 py-2.5 text-xs font-semibold text-error"
              >
                <FiShield className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg w-full gap-2"
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Kirish...
                </>
              ) : (
                <>
                  Kirish
                  <FiArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 rounded-field border border-dashed border-base-300 bg-base-200/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-base-content/40">
                  Demo owner hisobi
                </p>
                <p className="mt-1.5 font-mono text-xs font-semibold">
                  {DEMO_CREDENTIALS.email}
                </p>
                <p className="font-mono text-xs font-semibold">
                  {DEMO_CREDENTIALS.password}
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="btn btn-sm border border-base-300 bg-base-100"
              >
                To'ldirish
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2 rounded-field bg-primary/5 px-3 py-2.5 text-[11px] leading-relaxed text-base-content/50">
            <FiCheckCircle className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              Bu panel faqat owner uchun. Menejer, kassir va oshpazlar o'z
              panelidan foydalanadi.
            </span>
          </div>
        </div>
      </section>

      <section className="relative hidden overflow-hidden bg-neutral p-10 text-neutral-content lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.45),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(250,204,21,0.22),transparent_45%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative ml-auto flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
          <FiShield className="size-3.5" />
          Owner huquqi
        </div>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            Boshqaruv markazi
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white xl:text-5xl">
            Jamoa, filiallar va
            <br />
            <span className="text-emerald-300">sotuvlar — bir joyda.</span>
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
            Yangi xodim qo'shing, kerak bo'lsa o'chiring. Barcha filiallar
            tushumini va mijozlar oqimini Monitor'dagi kabi kuzatib boring.
          </p>

          <ul className="mt-8 space-y-3">
            {features.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-2.5 text-sm font-semibold text-white/75"
              >
                <Icon className="size-4 shrink-0 text-emerald-300" />
                {text}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex items-center gap-6 border-t border-white/10 pt-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white/40">
                <FiUsers className="size-3" />
                Filiallar
              </p>
              <p className="mt-1 text-lg font-extrabold text-white">
                Barchasi
              </p>
            </div>
            <div className="h-10 w-px bg-white/15" />
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white/40">
                <FiMapPin className="size-3" />
                Sotuvlar
              </p>
              <p className="mt-1 text-lg font-extrabold text-white">
                Real vaqtda
              </p>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-[11px] font-semibold text-white/35">
          <FiShield className="size-3.5" />
          Faqat owner uchun himoyalangan panel · Sedap POS 2026
        </div>
      </section>
    </main>
  )
}
