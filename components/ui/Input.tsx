'use client'

import { useId, useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  errors?: string[] | undefined
  hint?: string
}

/** Accessible text input with optional label, validation errors, hint, and password toggle. */
export default function Input({
  label,
  errors,
  hint,
  className,
  id: idProp,
  type,
  ...props
}: InputProps) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const hasError = !!errors?.length
  const isPassword = type === 'password'
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-foreground-secondary"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          id={id}
          type={isPassword && showPassword ? 'text' : type}
          className={cn(
            'w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground',
            'placeholder:text-foreground-muted',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2',
            isPassword && 'pr-10',
            hasError
              ? 'border-error/70 focus:ring-error/30'
              : 'border-border hover:border-border-hover focus:border-primary focus:ring-primary/30',
            className
          )}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted transition-colors hover:text-foreground"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>

      {hint && !hasError && (
        <p id={`${id}-hint`} className="text-xs text-foreground-muted">
          {hint}
        </p>
      )}

      {hasError && (
        <ul id={`${id}-error`} className="space-y-0.5">
          {errors!.map((e) => (
            <li key={e} className="text-xs text-error">
              {e}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
