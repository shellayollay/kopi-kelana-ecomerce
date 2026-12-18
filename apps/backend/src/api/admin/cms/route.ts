import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

export async function GET(
  req: MedusaRequest,
  res: MedusaResponse
) {
  try {
    const filePath = path.join(process.cwd(), "data", "cms.json")
    if (!fs.existsSync(filePath)) {
      return res.json({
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
      })
    }
    const data = fs.readFileSync(filePath, "utf-8")
    res.json(JSON.parse(data))
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
}

export async function POST(
  req: MedusaRequest,
  res: MedusaResponse
) {
  try {
    const filePath = path.join(process.cwd(), "data", "cms.json")
    const body = req.body as Record<string, unknown>
    
    let current = {}
    if (fs.existsSync(filePath)) {
      current = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    }

    const updated = { ...current, ...body }
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(filePath, JSON.stringify(updated, null, 2), "utf-8")

    res.json({ success: true, cms: updated })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
}
