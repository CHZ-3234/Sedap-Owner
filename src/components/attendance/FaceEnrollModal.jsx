import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FiCamera, FiTrash2, FiX } from 'react-icons/fi'
import { averageDescriptors, detectDescriptor, loadFaceApi, startCamera, stopCamera } from '@/utils/face'

const SAMPLES = 3

const messages = {
  none: "Yuz topilmadi. Kameraga to'g'ri qarang va yorug'likni tekshiring.",
  many: "Kadrda bir nechta yuz bor. Faqat shu xodim qolsin.",
}

// Owner registers a worker's face: 3 shots from the camera are averaged
// into one descriptor (numbers only, no photo is stored).
export default function FaceEnrollModal({ worker, saving, onClose, onSave, onClear }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [phase, setPhase] = useState('loading') // loading | ready | capturing
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState(0)
  const hasFace = Array.isArray(worker.faceDescriptor)

  useEffect(() => {
    let cancelled = false

    async function open() {
      try {
        await loadFaceApi()
        const stream = await startCamera(videoRef.current)
        if (cancelled) {
          stopCamera(stream)
          return
        }
        streamRef.current = stream
        setPhase('ready')
      } catch (reason) {
        if (cancelled) return
        const denied = reason?.name === 'NotAllowedError'
        setError(
          denied
            ? "Kameraga ruxsat berilmadi. Brauzer manzil satridagi kamera belgisidan ruxsat bering."
            : reason?.name === 'NotFoundError'
              ? 'Kamera topilmadi.'
              : reason?.message || "Kamerani yoki yuz modelini yuklab bo'lmadi (internet kerak).",
        )
        setPhase('ready')
      }
    }

    open()
    return () => {
      cancelled = true
      stopCamera(streamRef.current)
    }
  }, [])

  const capture = async () => {
    setError(null)
    setPhase('capturing')
    const samples = []

    for (let index = 0; index < SAMPLES; index += 1) {
      const result = await detectDescriptor(videoRef.current)
      if (result.error) {
        setError(messages[result.error])
        setPhase('ready')
        setProgress(0)
        return
      }
      samples.push(result.descriptor)
      setProgress(index + 1)
      await new Promise((resolve) => setTimeout(resolve, 500))
    }

    setPhase('ready')
    setProgress(0)
    onSave(averageDescriptors(samples))
  }

  const cameraReady = phase !== 'loading' && !error

  return createPortal(
    <div className="modal modal-open z-50">
      <div className="modal-box max-w-lg p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div>
            <h2 className="text-base font-extrabold">Yuzni ro'yxatga olish</h2>
            <p className="mt-0.5 text-xs text-base-content/50">
              {worker.fullName} · {hasFace ? "yuz ro'yxatda bor (yangilanadi)" : "yuz hali kiritilmagan"}
            </p>
          </div>
          <button type="button" onClick={onClose} className="btn btn-square btn-ghost btn-sm" aria-label="Yopish">
            <FiX className="size-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="relative aspect-[4/3] overflow-hidden rounded-box bg-neutral">
            <video ref={videoRef} muted playsInline className="size-full -scale-x-100 object-cover" />
            {phase === 'loading' && (
              <div className="absolute inset-0 grid place-items-center text-sm font-semibold text-neutral-content/70">
                Kamera va yuz modeli yuklanmoqda...
              </div>
            )}
            {phase === 'capturing' && (
              <div className="absolute inset-x-0 bottom-0 bg-neutral/70 px-4 py-2 text-center text-xs font-bold text-neutral-content">
                Qimirlamang... {progress}/{SAMPLES}
              </div>
            )}
          </div>

          {error && (
            <div role="alert" className="rounded-field border border-error/20 bg-error/10 px-3 py-2.5 text-xs font-semibold text-error">
              {error}
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-base-content/50">
            Faqat yuzning raqamli belgisi (128 ta son) saqlanadi, rasm saqlanmaydi. Xodim kameraga to'g'ri qarashi, yuzi
            ochiq va yorug' bo'lishi kerak.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-base-300/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          {hasFace ? (
            <button type="button" onClick={onClear} disabled={saving || phase === 'capturing'} className="btn btn-ghost btn-sm gap-2 text-error">
              <FiTrash2 className="size-3.5" /> Yuzni o'chirish
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Yopish</button>
            <button type="button" onClick={capture} disabled={!cameraReady || phase === 'capturing' || saving} className="btn btn-primary btn-sm gap-2">
              <FiCamera className="size-4" />
              {saving ? 'Saqlanmoqda...' : phase === 'capturing' ? 'Suratga olinmoqda...' : 'Suratga olish'}
            </button>
          </div>
        </div>
      </div>
      <button type="button" aria-label="Modalni yopish" onClick={onClose} className="modal-backdrop" />
    </div>,
    document.body,
  )
}
