import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

const defaultCms = {
  heroTitle: "Satu kopi, satu perjalanan.",
  heroSubtitle:
    "Pilih daerah di samping, lalu rasakan karakter kopinya sebelum kamu membeli.",
  heroBadge: "Jelajah rasa Nusantara",
  heroButtonText: "Belanja Kopi",
  heroButtonLink: "/store",
  heroBanners: [
    {
      title: "Satu kopi, satu perjalanan.",
      subtitle:
        "Pilih daerah di samping, lalu rasakan karakter kopinya sebelum kamu membeli.",
      image: "",
      ctaLabel: "Belanja Kopi",
      ctaHref: "/store",
    },
  ],
  ribbons: {
    flash_sale: {
      label: "Flash Sale",
      product_ids: [] as string[],
    },
    hot_sale: {
      label: "Hot Sale",
      product_ids: [] as string[],
    },
    top_pick: {
      label: "Top Pick",
      product_ids: [] as string[],
    },
  },
  navBrandName: "Kopi Kelana",
  footerDescription:
    "Biji kopi pilihan dari tanah Nusantara, disangrai segar dan dikirim ke rumahmu.",
  copyrightText: "© Kopi Kelana. Hak cipta dilindungi.",
  socialInstagram: "https://instagram.com",
  socialFacebook: "https://facebook.com",
  socialTwitter: "https://twitter.com",
  socialTiktok: "https://tiktok.com",
  contactTitle: "Hubungi Kami",
  contactAddress: "Jl. Kopi Nusantara No. 88, Jakarta Selatan",
  contactEmail: "halo@kopikelana.id",
  contactPhone: "+62 812-3456-7890",
  workingHours: "Senin - Jumat: 09:00 - 17:00 WIB",
  whatsappNumber: "6281234567890",
  whatsappMessage: "Halo Kopi Kelana, saya ingin bertanya tentang produk kopi.",
  whatsappEnabled: true,
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const filePath = path.join(process.cwd(), "data", "cms.json")
    if (!fs.existsSync(filePath)) {
      return res.json(defaultCms)
    }

    const saved = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    return res.json({
      ...defaultCms,
      ...saved,
      heroBanners:
        Array.isArray(saved.heroBanners) && saved.heroBanners.length > 0
          ? saved.heroBanners
          : defaultCms.heroBanners,
      ribbons: {
        flash_sale: {
          ...defaultCms.ribbons.flash_sale,
          ...(saved.ribbons?.flash_sale || {}),
        },
        hot_sale: {
          ...defaultCms.ribbons.hot_sale,
          ...(saved.ribbons?.hot_sale || {}),
        },
        top_pick: {
          ...defaultCms.ribbons.top_pick,
          ...(saved.ribbons?.top_pick || {}),
        },
      },
    })
  } catch (error) {
    return res.status(500).json({ error: String(error) })
  }
}
