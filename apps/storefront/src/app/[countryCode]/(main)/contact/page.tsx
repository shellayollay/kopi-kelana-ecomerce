import { getCmsSettings } from "@lib/data/cms"
import { Metadata } from "node_modules/next"

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Hubungi Kopi Kelana",
}

export default async function ContactPage() {
  const cms = await getCmsSettings()

  return (
    <div className="content-container py-12 small:py-20">
      <div className="mx-auto max-w-5xl flex flex-col gap-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-800">
            Bantuan & Layanan
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 small:text-4xl">
            {cms.contactTitle || "Hubungi Kami"}
          </h1>
          <p className="text-stone-600 mt-3 text-base leading-relaxed">
            Ada pertanyaan, kolaborasi, atau butuh bantuan seputar produk Kopi Kelana? Jangan ragu untuk menghubungi tim kami.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Kolom Kiri: Kartu Informasi Kontak & WhatsApp */}
          <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm flex flex-col gap-y-6">
            <h2 className="text-xl font-bold text-stone-900 border-b border-stone-100 pb-4">
              Informasi Kontak
            </h2>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-900 shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <span className="font-semibold text-stone-900 block uppercase text-xs tracking-wider">Alamat</span>
                  <p className="mt-1 text-stone-600 leading-relaxed">{cms.contactAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-900 shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <span className="font-semibold text-stone-900 block uppercase text-xs tracking-wider">Jam Operasional</span>
                  <p className="mt-1 text-stone-600 leading-relaxed">{cms.workingHours}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-900 shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <span className="font-semibold text-stone-900 block uppercase text-xs tracking-wider">Email</span>
                  <p className="mt-1 text-stone-600">{cms.contactEmail}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-900 shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <span className="font-semibold text-stone-900 block uppercase text-xs tracking-wider">Telepon</span>
                  <p className="mt-1 text-stone-600">{cms.contactPhone}</p>
                </div>
              </div>
            </div>

            {cms.whatsappEnabled && cms.whatsappNumber && (
              <div className="pt-4 border-t border-stone-100">
                <a
                  href={`https://wa.me/${cms.whatsappNumber}?text=${encodeURIComponent(cms.whatsappMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-full bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors w-full"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                  </svg>
                  Chat via WhatsApp
                </a>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Kartu Bantuan & Informasi Bantuan Pelanggan */}
          <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm flex flex-col gap-y-6">
            <h2 className="text-xl font-bold text-stone-900 border-b border-stone-100 pb-4">
              Bantuan & FAQ Pelanggan
            </h2>

            <div className="space-y-4 text-sm text-stone-600">
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-100">
                <h3 className="font-semibold text-stone-900 mb-1">Pengiriman & Resi</h3>
                <p>Pesanan dikirim dari Malang menggunakan kurir terpercaya. Nomor resi dapat dilacak melalui halaman detail pesanan setelah pesanan diproses.</p>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-100">
                <h3 className="font-semibold text-stone-900 mb-1">Kebijakan Retur & Komplain</h3>
                <p>Jika pesanan yang diterima tidak sesuai atau mengalami kendala, Anda dapat mengajukan retur langsung melalui menu Pesanan Saya selambat-lambatnya 2 hari setelah barang diterima.</p>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-100">
                <h3 className="font-semibold text-stone-900 mb-1">Metode Pembayaran</h3>
                <p>Kami mendukung pembayaran aman melalui transfer bank, QRIS, e-wallet, dan instrumen pembayaran instan lainnya melalui Xendit.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

