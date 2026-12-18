import { Metadata } from "next"
import { Suspense } from "react"
import GoogleCallback from "@modules/account/components/google-callback"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Google Login",
  description: "Authenticating with Google.",
}

export default function GoogleCallbackPage() {
  return (
    <div className="w-full flex justify-center px-8 py-12">
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
            <h1 className="text-xl font-semibold text-kelana-ink">
              Menghubungkan akun Google...
            </h1>
            <p className="mt-3 text-sm text-ui-fg-subtle">
              Mohon tunggu, login sedang diproses.
            </p>
          </div>
        }
      >
        <GoogleCallback />
      </Suspense>
    </div>
  )
}
