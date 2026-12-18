"use client"

import React from "react"
import { useFormStatus } from "react-dom"

const base =
  "inline-flex items-center justify-center rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"

const sizes = {
  small: "h-9 px-4 text-xs",
  medium: "h-11 px-6 text-sm",
  large: "h-12 px-8 text-sm",
}

const variants = {
  primary: "bg-kelana-olive text-white hover:bg-kelana-olive-dark",
  secondary:
    "border border-kelana-olive bg-white text-kelana-olive hover:bg-kelana-olive/10",
  transparent: "bg-transparent text-kelana-olive hover:bg-kelana-olive/10",
}

export function SubmitButton({
  children,
  variant = "primary",
  size = "medium",
  className,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  variant?: "primary" | "secondary" | "transparent" | null
  size?: "small" | "medium" | "large"
  className?: string
  "data-testid"?: string
}) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={[base, sizes[size], variants[variant || "primary"], className]
        .filter(Boolean)
        .join(" ")}
      data-testid={dataTestId}
    >
      {children}
    </button>
  )
}