import { useState } from 'react'
import { FiImage } from 'react-icons/fi'

// Product photo. Falls back to the emoji, then to a plain icon, so a missing
// or broken image never breaks the layout.
export default function ProductImage({ product, className = '', iconClass = 'text-4xl' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const showImage = Boolean(product.image) && failedSrc !== product.image

  return (
    <div className={`overflow-hidden bg-base-200 ${className}`}>
      {showImage ? (
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={() => setFailedSrc(product.image)}
          className="size-full object-cover"
        />
      ) : (
        <div className="grid size-full place-items-center text-base-content/30">
          {product.emoji ? (
            <span className={iconClass}>{product.emoji}</span>
          ) : (
            <FiImage className="size-8" />
          )}
        </div>
      )}
    </div>
  )
}
