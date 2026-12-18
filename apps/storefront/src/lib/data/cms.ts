import { sdk } from "@lib/config"

export async function getCmsSettings() {
  try {
    const res = await sdk.client.fetch<{
      heroTitle: string
      heroSubtitle: string
      heroBadge: string
      heroButtonText: string
      heroButtonLink: string
      navBrandName: string
      footerDescription: string
      copyrightText: string
      socialInstagram: string
      socialFacebook: string
      socialTwitter: string
      socialTiktok: string
      contactTitle: string
      contactAddress: string
      contactEmail: string
      contactPhone: string
      workingHours: string
      whatsappNumber: string
      whatsappMessage: string
      whatsappEnabled: boolean
    }>("/store/cms", {
      method: "GET",
      cache: "no-store",
    })
    return res
  } catch (error) {
    return {
      heroTitle: "Satu kopi, satu perjalanan.",
      heroSubtitle: "Pilih daerah di samping, lalu rasakan karakter kopinya sebelum kamu membeli.",
      heroBadge: "Jelajah rasa Nusantara",
      heroButtonText: "Belanja Kopi",
      heroButtonLink: "/store",
      navBrandName: "Kopi Kelana",
      footerDescription: "Biji kopi pilihan dari tanah Nusantara, disangrai segar dan dikirim ke rumahmu.",
      copyrightText: "© Kopi Kelana. Hak cipta dilindungi.",
      socialInstagram: "https://instagram.com/kopikelana",
      socialFacebook: "https://facebook.com/kopikelana",
      socialTwitter: "https://twitter.com/kopikelana",
      socialTiktok: "https://tiktok.com/@kopikelana",
      contactTitle: "Hubungi Kami",
      contactAddress: "Jl. Kopi Nusantara No. 88, Jakarta Selatan",
      contactEmail: "halo@kopikelana.id",
      contactPhone: "+62 812-3456-7890",
      workingHours: "Senin - Jumat: 09:00 - 17:00 WIB",
      whatsappNumber: "6281234567890",
      whatsappMessage: "Halo Kopi Kelana, saya ingin bertanya tentang produk kopi.",
      whatsappEnabled: true
    }
  }
}
