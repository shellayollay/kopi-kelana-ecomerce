"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams, usePathname } from "next/navigation"
import { authenticateGoogleCallback } from "@lib/data/customer"

const GoogleCallback = () => {
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const started = useRef(false)

  const segment = pathname.split("/")[1]
  const countryCode = segment && segment !== "account" ? segment : "id"

  useEffect(() => {
    if (started.current) {
      return
    }

    started.current = true

    const validateCallback = async () => {
      try {
        const queryParams = Object.fromEntries(searchParams.entries())

        if (queryParams.error) {
          throw new Error("Kamu membatalkan proses login Google.")
        }

        const result = await authenticateGoogleCallback(queryParams)

        if (!result.success) {
          throw new Error(result.error || "Gagal masuk menggunakan Google.")
        }

        window.location.replace(`/${countryCode}/account`)
      } catch (err) {
        console.error("Google login callback error:", err)
        let errorMessage = "Gagal masuk menggunakan Google."
        if (err instanceof Error) {
          errorMessage = err.message
        } else if (typeof err === "object" && err !== null && "message" in err) {
          errorMessage = String((err as { message: unknown }).message)
        } else if (typeof err === "string") {
          errorMessage = err
        }
        setError(errorMessage)
      }
    }

    void validateCallback()
  }, [searchParams, countryCode])

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
      {error ? (
        <>
          <h1 className="text-xl font-semibold text-kelana-ink">
            Login Google gagal
          </h1>

          <p className="mt-3 text-center text-sm text-ui-fg-subtle">{error}</p>

          <a
            href={`/${countryCode}/account`}
            className="mt-6 text-kelana-olive underline"
          >
            Kembali ke halaman login
          </a>
        </>
      ) : (
        <>
          <h1 className="text-xl font-semibold text-kelana-ink">
            Menghubungkan akun Google...
          </h1>

          <p className="mt-3 text-sm text-ui-fg-subtle">
            Mohon tunggu, login sedang diproses.
          </p>
        </>
      )}
    </div>
  )
}

export default GoogleCallback
