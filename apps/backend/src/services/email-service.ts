import fs from "fs"
import path from "path"
import os from "os"
import nodemailer from "nodemailer"

export type EmailLog = {
  id: string
  to: string
  subject: string
  body: string
  type: string
  status: "sent" | "failed"
  error?: string
  created_at: string
}

export type EmailOptions = {
  to: string
  subject?: string
  body?: string
  html?: string
  type: string
  status?: "sent" | "failed"
  order?: any
  cart?: any
  trackingNumber?: string
  courier?: string
  trackingUrl?: string
}

const filePath = path.join(os.tmpdir(), "kopi-kelana-email-logs.json")

function formatRupiah(amount: number = 0): string {
  try {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount)
  } catch (e) {
    return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`
  }
}

function wrapEmailTemplate(title: string, contentHtml: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>${title}</title>
    <style>
      body {
        background-color: #FAF7F2;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #2C221E;
        margin: 0;
        padding: 0;
      }
      .email-wrapper {
        width: 100%;
        background-color: #FAF7F2;
        padding: 40px 0;
      }
      .email-card {
        max-width: 600px;
        margin: 0 auto;
        background-color: #FFFFFF;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(74, 53, 37, 0.08);
        border: 1px solid #EBE3D8;
      }
      .email-header {
        background-color: #4A3525;
        color: #FAF7F2;
        padding: 30px;
        text-align: center;
      }
      .email-header h1 {
        margin: 0;
        font-size: 24px;
        letter-spacing: 2px;
        text-transform: uppercase;
        font-weight: 700;
      }
      .email-header p {
        margin: 8px 0 0 0;
        font-size: 14px;
        color: #D6C5B3;
      }
      .email-body {
        padding: 30px;
      }
      h2 {
        color: #4A3525;
        font-size: 20px;
        margin-top: 0;
      }
      p {
        line-height: 1.6;
        color: #4A3525;
        font-size: 15px;
      }
      .btn {
        display: inline-block;
        background-color: #4A3525;
        color: #FAF7F2 !important;
        padding: 12px 28px;
        border-radius: 6px;
        text-decoration: none;
        font-weight: 600;
        text-align: center;
        margin: 20px 0;
      }
      .btn:hover {
        background-color: #35261B;
      }
      table.items-table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      table.items-table th {
        background-color: #F5F0EB;
        color: #4A3525;
        padding: 12px;
        text-align: left;
        font-size: 13px;
        text-transform: uppercase;
        border-bottom: 2px solid #EBE3D8;
      }
      table.items-table td {
        padding: 12px;
        border-bottom: 1px solid #EBE3D8;
        font-size: 14px;
        color: #2C221E;
      }
      .totals-section {
        margin-top: 20px;
        border-top: 2px solid #EBE3D8;
        padding-top: 15px;
      }
      .total-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        font-size: 14px;
        color: #4A3525;
      }
      .total-row.grand-total {
        font-weight: bold;
        font-size: 16px;
        color: #4A3525;
        border-top: 1px dashed #EBE3D8;
        padding-top: 8px;
      }
      .info-box {
        background-color: #F5F0EB;
        padding: 15px;
        border-radius: 8px;
        margin: 20px 0;
      }
      .email-footer {
        background-color: #F5F0EB;
        text-align: center;
        padding: 20px;
        font-size: 12px;
        color: #8C6D53;
        border-top: 1px solid #EBE3D8;
      }
    </style>
  </head>
  <body>
    <div class="email-wrapper">
      <div class="email-card">
        <div class="email-header">
          <h1>Kopi Kelana</h1>
          <p>Roastery & Artisan Coffee</p>
        </div>
        <div class="email-body">
          ${contentHtml}
        </div>
        <div class="email-footer">
          <p>&copy; ${new Date().getFullYear()} Kopi Kelana. Seluruh Hak Cipta Dilindungi.<br>
          <a href="${baseUrl}" style="color: #4A3525; text-decoration: underline;">Kunjungi Website Kami</a></p>
        </div>
      </div>
    </div>
  </body>
  </html>
  `
}

function generateOrderPlacedHtml(order: any): { subject: string; html: string; text: string } {
  const orderNumber = order?.display_id ? `#${order.display_id}` : `#${String(order?.id || "").slice(-6)}`
  const subject = `Konfirmasi Pesanan Kopi Kelana ${orderNumber}`
  const shippingAddress = order?.shipping_address || {}
  const items = (order?.items || []) as any[]

  let itemsHtml = ""
  let textItems = ""
  for (const item of items) {
    const title = item.title || item.product_title || "Produk Kopi Kelana"
    const variant = item.variant_title ? ` (${item.variant_title})` : ""
    const qty = item.quantity || 1
    const price = item.unit_price ?? item.total ?? 0
    const itemTotal = price * qty
    itemsHtml += `
      <tr>
        <td>${title}${variant}</td>
        <td style="text-align: center;">${qty}</td>
        <td style="text-align: right;">${formatRupiah(itemTotal)}</td>
      </tr>
    `
    textItems += `- ${title}${variant} x ${qty} = ${formatRupiah(itemTotal)}\n`
  }

  const subtotal = order?.subtotal ?? 0
  const shippingTotal = order?.shipping_total ?? 0
  const discountTotal = order?.discount_total ?? 0
  const taxTotal = order?.tax_total ?? 0
  const grandTotal = order?.total ?? (subtotal + shippingTotal + taxTotal - discountTotal)

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  const orderUrl = `${baseUrl}/orders/${order?.id}`

  const contentHtml = `
    <h2>Terima Kasih atas Pesanan Anda!</h2>
    <p>Halo <strong>${shippingAddress.first_name || order?.customer?.first_name || "Pelanggan Setia"}</strong>,</p>
    <p>Pesanan kamu <strong>${orderNumber}</strong> telah berhasil dibuat dan sedang disiapkan oleh roastery kami.</p>
    
    <div class="info-box">
      <p style="margin: 0 0 8px 0; font-weight: bold; color: #4A3525;">Detail Pengiriman:</p>
      <p style="margin: 0; font-size: 14px; color: #2C221E;">
        ${shippingAddress.first_name || ""} ${shippingAddress.last_name || ""}<br>
        ${shippingAddress.address_1 || ""}, ${shippingAddress.city || ""}, ${shippingAddress.province || ""} ${shippingAddress.postal_code || ""}<br>
        No. Telepon: ${shippingAddress.phone || "-"}<br>
        Email: ${order?.email || shippingAddress.email || "-"}
      </p>
    </div>

    <h3 style="color: #4A3525; margin-top: 25px;">Rincian Produk</h3>
    <table class="items-table">
      <thead>
        <tr>
          <th>Produk</th>
          <th style="text-align: center;">Jumlah</th>
          <th style="text-align: right;">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml || '<tr><td colspan="3" style="text-align: center;">Tidak ada rincian produk</td></tr>'}
      </tbody>
    </table>

    <div class="totals-section">
      <div class="total-row">
        <span>Subtotal Produk</span>
        <span>${formatRupiah(subtotal)}</span>
      </div>
      ${shippingTotal > 0 ? `
      <div class="total-row">
        <span>Biaya Pengiriman</span>
        <span>${formatRupiah(shippingTotal)}</span>
      </div>` : ""}
      ${discountTotal > 0 ? `
      <div class="total-row" style="color: #2e7d32;">
        <span>Diskon Voucher</span>
        <span>-${formatRupiah(discountTotal)}</span>
      </div>` : ""}
      <div class="total-row grand-total">
        <span>Total Pembayaran</span>
        <span>${formatRupiah(grandTotal)}</span>
      </div>
    </div>

    <div style="text-align: center; margin-top: 30px;">
      <a href="${orderUrl}" class="btn">Lihat Detail Pesanan</a>
    </div>
  `

  const text = `Terima kasih telah memesan di Kopi Kelana!\n\nPesanan ${orderNumber} kamu sedang diproses.\n\nRincian:\n${textItems}\nTotal: ${formatRupiah(grandTotal)}\n\nKunjungi website kami untuk detail lebih lanjut.`

  return { subject, html: wrapEmailTemplate(subject, contentHtml), text }
}

function generateAbandonedCartHtml(cart: any): { subject: string; html: string; text: string } {
  const subject = "Pengingat: Keranjang Belanja Kopi Kelana Kamu Menunggu"
  const items = (cart?.items || []) as any[]

  let itemsHtml = ""
  let textItems = ""
  for (const item of items) {
    const title = item.title || item.product_title || "Produk Pilihan Kopi Kelana"
    const variant = item.variant_title ? ` (${item.variant_title})` : ""
    const qty = item.quantity || 1
    const price = item.unit_price ?? item.total ?? 0
    const itemTotal = price * qty
    itemsHtml += `
      <tr>
        <td>${title}${variant}</td>
        <td style="text-align: center;">${qty}</td>
        <td style="text-align: right;">${formatRupiah(itemTotal)}</td>
      </tr>
    `
    textItems += `- ${title}${variant} x ${qty} = ${formatRupiah(itemTotal)}\n`
  }

  const total = cart?.total ?? 0
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  const checkoutUrl = `${baseUrl}/checkout`

  const contentHtml = `
    <h2>Ada Barang Favorit di Keranjang Kamu</h2>
    <p>Halo,</p>
    <p>Kami melihat ada beberapa item artisan kopi dan perlengkapan seduh pilihan yang tertinggal di keranjang belanja Kopi Kelana kamu. Stok terbatas, yuk selesaikan pesananmu sekarang!</p>

    ${items.length > 0 ? `
    <h3 style="color: #4A3525; margin-top: 25px;">Item di Keranjang</h3>
    <table class="items-table">
      <thead>
        <tr>
          <th>Produk</th>
          <th style="text-align: center;">Jumlah</th>
          <th style="text-align: right;">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>
    ` : ""}

    <div class="totals-section">
      <div class="total-row grand-total">
        <span>Estimasi Total</span>
        <span>${formatRupiah(total)}</span>
      </div>
    </div>

    <div style="text-align: center; margin-top: 30px;">
      <a href="${checkoutUrl}" class="btn">Selesaikan Checkout Sekarang</a>
    </div>
  `

  const text = `Halo,\n\nAda item menarik di keranjang belanja Kopi Kelana kamu (Total: ${formatRupiah(total)}). Selesaikan pesananmu sebelum kehabisan!\n\nKunjungi: ${checkoutUrl}`

  return { subject, html: wrapEmailTemplate(subject, contentHtml), text }
}

function generateShipmentHtml(order: any, trackingNumber?: string, courier?: string, trackingUrl?: string): { subject: string; html: string; text: string } {
  const orderNumber = order?.display_id ? `#${order.display_id}` : `#${String(order?.id || "").slice(-6)}`
  const subject = `Pesanan ${orderNumber} Telah Dikirim - Kopi Kelana`
  const courierName = courier || "Kurir Reguler"
  const resi = trackingNumber || "-"
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  const trackUrl = trackingUrl || `${baseUrl}/orders/${order?.id}`

  const contentHtml = `
    <h2>Pesanan Kamu Sudah Dalam Perjalanan!</h2>
    <p>Kabar gembira! Pesanan <strong>${orderNumber}</strong> telah diserahterimakan ke pihak kurir dan sedang menuju ke alamat pengiriman kamu.</p>

    <div class="info-box">
      <p style="margin: 0 0 8px 0; font-weight: bold; color: #4A3525;">Informasi Pengiriman:</p>
      <p style="margin: 0; font-size: 14px; color: #2C221E;">
        Nomor Order: ${orderNumber}<br>
        Kurir: <strong>${courierName}</strong><br>
        Nomor Resi (AWB): <strong>${resi}</strong>
      </p>
    </div>

    <p>Kamu dapat melacak perjalanan paket pesananmu melalui tombol di bawah ini.</p>

    <div style="text-align: center; margin-top: 30px;">
      <a href="${trackUrl}" class="btn">Lacak Paket Pengiriman</a>
    </div>
  `

  const text = `Pesanan ${orderNumber} telah dikirim!\nKurir: ${courierName}\nNomor Resi: ${resi}\n\nTerima kasih telah berbelanja di Kopi Kelana!`

  return { subject, html: wrapEmailTemplate(subject, contentHtml), text }
}

function generateReturnHtml(order: any, type: string): { subject: string; html: string; text: string } {
  const orderNumber = order?.display_id ? `#${order.display_id}` : `#${String(order?.id || "").slice(-6)}`
  const isReceived = type === "order_return_received"
  const subject = isReceived ? `Barang Retur Diterima ${orderNumber} - Kopi Kelana` : `Konfirmasi Permintaan Retur ${orderNumber} - Kopi Kelana`

  const message = isReceived
    ? `Barang retur untuk pesanan <strong>${orderNumber}</strong> telah kami terima di gudang Kopi Kelana dan sedang dalam proses pemeriksaan oleh tim quality control kami.`
    : `Permintaan pengembalian (return) untuk pesanan <strong>${orderNumber}</strong> telah kami terima dan sedang ditinjau oleh tim layanan pelanggan kami.`

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  const supportUrl = `${baseUrl}/contact`

  const contentHtml = `
    <h2>${isReceived ? "Barang Retur Diterima" : "Permintaan Retur Diproses"}</h2>
    <p>Halo,</p>
    <p>${message}</p>

    <div class="info-box">
      <p style="margin: 0; font-size: 14px; color: #4A3525;">
        Nomor Pesanan: <strong>${orderNumber}</strong><br>
        Status: <strong>${isReceived ? "Diterima di Gudang" : "Dalam Peninjauan"}</strong>
      </p>
    </div>

    <p>Jika ada pertanyaan lebih lanjut seputar proses pengembalian ini, jangan ragu untuk menghubungi tim dukungan kami.</p>

    <div style="text-align: center; margin-top: 30px;">
      <a href="${supportUrl}" class="btn">Hubungi Layanan Pelanggan</a>
    </div>
  `

  const text = `${isReceived ? "Barang retur diterima" : "Permintaan retur diterima"} untuk pesanan ${orderNumber}.\n\nTerima kasih telah berbelanja di Kopi Kelana!`

  return { subject, html: wrapEmailTemplate(subject, contentHtml), text }
}

function generatePaymentCapturedHtml(customSubject?: string, customBody?: string): { subject: string; html: string; text: string } {
  const subject = customSubject || "Konfirmasi Pembayaran Berhasil - Kopi Kelana"
  const bodyText = customBody || "Pembayaran untuk transaksi kamu telah berhasil dikonfirmasi dan diterima."
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

  const contentHtml = `
    <h2>Pembayaran Berhasil Diterima</h2>
    <p>${bodyText.replace(/\n/g, "<br/>")}</p>

    <div style="text-align: center; margin-top: 30px;">
      <a href="${baseUrl}" class="btn">Kunjungi Kopi Kelana</a>
    </div>
  `

  return { subject, html: wrapEmailTemplate(subject, contentHtml), text: bodyText }
}

function generateUnpaidOrderHtml(order: any): { subject: string; html: string; text: string } {
  const orderNumber = order?.display_id ? `#${order.display_id}` : `#${String(order?.id || "").slice(-6)}`
  const subject = `Menunggu Pembayaran Pesanan ${orderNumber} - Kopi Kelana`
  const grandTotal = order?.total ?? 0
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  const orderUrl = `${baseUrl}/id/account/orders/details/${order?.id}`

  const contentHtml = `
    <h2>Selesaikan Pembayaran Pesanan Kamu</h2>
    <p>Halo <strong>${order?.shipping_address?.first_name || order?.customer?.first_name || "Pelanggan Setia"}</strong>,</p>
    <p>Pesanan <strong>${orderNumber}</strong> sebesar <strong>${formatRupiah(grandTotal)}</strong> masih menunggu pembayaran. Segera selesaikan pembayaran dalam <strong>1 jam</strong> sebelum pesanan dibatalkan otomatis oleh sistem.</p>

    <div style="text-align: center; margin-top: 25px;">
      <a href="${orderUrl}" class="btn">Lanjutkan Pembayaran</a>
    </div>
  `
  const text = `Pesanan ${orderNumber} sebesar ${formatRupiah(grandTotal)} menunggu pembayaran. Selesaikan pembayaran di ${orderUrl}`
  return { subject, html: wrapEmailTemplate(subject, contentHtml), text }
}

function generateDeliveredHtml(order: any): { subject: string; html: string; text: string } {
  const orderNumber = order?.display_id ? `#${order.display_id}` : `#${String(order?.id || "").slice(-6)}`
  const subject = `Pesanan ${orderNumber} Telah Sampai - Kopi Kelana`
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  const orderUrl = `${baseUrl}/id/account/orders/details/${order?.id}`

  const contentHtml = `
    <h2>Pesanan Kamu Telah Sampai!</h2>
    <p>Halo <strong>${order?.shipping_address?.first_name || order?.customer?.first_name || "Pelanggan Setia"}</strong>,</p>
    <p>Pesanan <strong>${orderNumber}</strong> telah diterima di alamat tujuan. Selamat menikmati seduhan kopi pilihan dari <strong>Kopi Kelana</strong>!</p>

    <div style="text-align: center; margin-top: 25px;">
      <a href="${orderUrl}" class="btn">Lihat Detail & Beri Ulasan</a>
    </div>
  `
  const text = `Pesanan ${orderNumber} telah sampai! Lihat detail & beri ulasan di ${orderUrl}`
  return { subject, html: wrapEmailTemplate(subject, contentHtml), text }
}

function generateReviewReminderHtml(order: any): { subject: string; html: string; text: string } {
  const orderNumber = order?.display_id ? `#${order.display_id}` : `#${String(order?.id || "").slice(-6)}`
  const subject = `Yuk Bagikan Ulasan untuk Pesanan ${orderNumber} - Kopi Kelana`
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  const orderUrl = `${baseUrl}/id/account/orders/details/${order?.id}`

  const contentHtml = `
    <h2>Bagaimana Rasa Kopi Pilihanmu?</h2>
    <p>Halo <strong>${order?.shipping_address?.first_name || order?.customer?.first_name || "Pelanggan Setia"}</strong>,</p>
    <p>Pesanan <strong>${orderNumber}</strong> kamu belum diulas. Ceritakan pengalaman menyeduhmu dan berikan rating untuk membantu pecinta kopi lainnya!</p>

    <div style="text-align: center; margin-top: 25px;">
      <a href="${orderUrl}" class="btn">Tulis Ulasan Sekarang</a>
    </div>
  `
  const text = `Pesanan ${orderNumber} belum diulas. Tulis ulasanmu sekarang di ${orderUrl}`
  return { subject, html: wrapEmailTemplate(subject, contentHtml), text }
}

function generateDefaultHtml(subject: string, body: string): { subject: string; html: string; text: string } {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"
  const contentHtml = `
    <h2>${subject}</h2>
    <p>${body.replace(/\n/g, "<br/>")}</p>

    <div style="text-align: center; margin-top: 30px;">
      <a href="${baseUrl}" class="btn">Kunjungi Kopi Kelana</a>
    </div>
  `

  return { subject, html: wrapEmailTemplate(subject, contentHtml), text: body }
}

export async function logEmail(data: EmailOptions): Promise<EmailLog> {
  let logs: EmailLog[] = []
  
  try {
    if (fs.existsSync(filePath)) {
      logs = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    }
  } catch (e) {
    logs = []
  }

  const from = process.env.SMTP_FROM || process.env.SMTP_USER || "noreply@kopikelana.id"

  let status: "sent" | "failed" = data.status || "sent"
  let errorMessage: string | undefined = undefined

  let subject = data.subject || "Notifikasi Kopi Kelana"
  let htmlBody = data.html || ""
  let textBody = data.body || ""

  if (data.type === "order_placed" && data.order) {
    const rendered = generateOrderPlacedHtml(data.order)
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
  } else if (data.type === "abandoned_cart" && data.cart) {
    const rendered = generateAbandonedCartHtml(data.cart)
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
  } else if (data.type === "shipment_created" || data.type === "fulfillment_created") {
    const rendered = generateShipmentHtml(data.order, data.trackingNumber, data.courier, data.trackingUrl)
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
  } else if (data.type === "order_return_requested" || data.type === "order_return_received") {
    const rendered = generateReturnHtml(data.order, data.type)
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
    } else if (data.type === "payment_captured") {
    const rendered = generatePaymentCapturedHtml(data.subject, data.body)
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
  } else if (data.type === "order_unpaid" && data.order) {
    const rendered = generateUnpaidOrderHtml(data.order)
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
  } else if (data.type === "order_delivered" && data.order) {
    const rendered = generateDeliveredHtml(data.order)
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
  } else if (data.type === "review_reminder" && data.order) {
    const rendered = generateReviewReminderHtml(data.order)
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
  } else {
    const rendered = generateDefaultHtml(data.subject || "Notifikasi Kopi Kelana", data.body || "Informasi terbaru dari Kopi Kelana")
    subject = data.subject || rendered.subject
    htmlBody = rendered.html
    textBody = rendered.text
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    await transporter.sendMail({
      from,
      to: data.to,
      subject,
      text: textBody,
      html: htmlBody,
    })
    console.log(`[EmailService] Nodemailer sent email to ${data.to} [Type: ${data.type}]`)
    status = "sent"
  } catch (err: any) {
    status = "failed"
    errorMessage = err?.message || String(err)
    console.error(`[EmailService] Nodemailer failed to send email to ${data.to}:`, errorMessage)
  }

  const newLog: EmailLog = {
    id: `email_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    to: data.to,
    subject,
    body: textBody,
    type: data.type,
    status,
    ...(errorMessage ? { error: errorMessage } : {}),
    created_at: new Date().toISOString(),
  }

  logs.unshift(newLog)

  if (logs.length > 100) {
    logs = logs.slice(0, 100)
  }

  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }

  try {
    fs.writeFileSync(filePath, JSON.stringify(logs, null, 2), "utf-8")
    console.log(`[EmailService] Email logged to ${data.to} [Type: ${data.type}] - Status: ${status}`)
  } catch (writeErr) {
    console.error("[EmailService] Error writing email logs file:", writeErr)
  }

  return newLog
}

export function getEmailLogs(): EmailLog[] {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"))
    }
  } catch (e) {}
  return []
}
