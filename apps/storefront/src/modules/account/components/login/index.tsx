
"use client"

import { useActionState, useState } from "react"
import { useParams } from "next/navigation"

import { login } from "@lib/data/customer"
import { sdk } from "@lib/config"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const toErrorText = (value: unknown): string | null => {
  if (typeof value === "string") {
    return value
  }
  if (value && typeof value === "object" && "error" in value) {
    const error = (value as { error?: unknown }).error
    return typeof error === "string" ? error : null
  }
  return null
}

const Login = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(login, null)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleError, setGoogleError] = useState<string | null>(null)
  const { countryCode } = useParams() as { countryCode: string }
  const currentCountry = countryCode || "id"

  const loginWithGoogle = async () => {
    try {
      setGoogleLoading(true)
      setGoogleError(null)

      const callbackUrl = `${window.location.origin}/${currentCountry}/auth/google/callback`

      const result = await sdk.auth.login("customer", "google", {
        callbackUrl,
      })

      if (
        typeof result === "object" &&
        result !== null &&
        ("mfa_required" in result || "verification_required" in result)
      ) {
        throw new Error("Akun memerlukan proses verifikasi tambahan.")
      }

      if (
        typeof result === "object" &&
        result !== null &&
        "location" in result &&
        typeof result.location === "string"
      ) {
        window.location.href = result.location
        return
      }

      if (typeof result === "string") {
        window.location.reload()
        return
      }

      throw new Error("Autentikasi Google gagal.")
    } catch (error) {
      setGoogleError(
        error instanceof Error ? error.message : "Gagal masuk dengan Google."
      )
      setGoogleLoading(false)
    }
  }

  return (
    <div
      className="flex w-full max-w-sm flex-col items-center"
      data-testid="login-page"
    >
      <h1 className="mb-3 text-center text-2xl font-bold text-kelana-ink">
        Selamat datang kembali
      </h1>
      <p className="mb-8 text-center text-base-regular text-ui-fg-subtle">
        Masuk untuk melihat pesanan dan menyimpan alamatmu.
      </p>

      <form className="w-full" action={formAction}>
        <div className="flex w-full flex-col gap-y-2">
          <Input
            label="Email"
            name="email"
            type="email"
            title="Masukkan alamat email yang valid."
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label="Kata sandi"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>

        <ErrorMessage
          error={toErrorText(message)}
          data-testid="login-error-message"
        />

        <SubmitButton
          data-testid="sign-in-button"
          className="mt-6 w-full"
          size="large"
        >
          Masuk
        </SubmitButton>
      </form>

      <div className="my-5 flex w-full items-center gap-3">
        <div className="h-px flex-1 bg-ui-border-base" />
        <span className="text-small-regular text-ui-fg-subtle">atau</span>
        <div className="h-px flex-1 bg-ui-border-base" />
      </div>

      <button
        type="button"
        onClick={loginWithGoogle}
        disabled={googleLoading}
        className="w-full rounded-md border border-ui-border-base py-3 text-small-regular font-medium hover:bg-ui-bg-subtle disabled:opacity-50"
      >
        {googleLoading ? "Menghubungkan..." : "Masuk dengan Google"}
      </button>

      <ErrorMessage error={googleError} />

      <span className="mt-6 text-center text-small-regular text-ui-fg-subtle">
        Belum jadi member?{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="font-medium text-kelana-olive underline"
          data-testid="register-button"
        >
          Daftar
        </button>
        .
      </span>
    </div>
  )
}

export default Login