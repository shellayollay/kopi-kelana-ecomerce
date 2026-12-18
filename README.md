Kopi Kelana — Headless E-Commerce Platform

Kopi Kelana adalah prototipe sistem single-brand headless e-commerce untuk penjualan biji kopi dan produk kopi lokal berbasis MedusaJS v2, Next.js 14, dan PostgreSQL. Proyek ini dikembangkan sebagai bagian dari program Magang Kerja Industri (MKI) di PT 3PM Solution Malang.

Fitur Utama Sistem


1. Storefront (Sisi Pelanggan)

• Katalog & Detail Produk Dinamis: Pemilihan varian ukuran/berat kemasan, harga dalam IDR, informasi ketersediaan stok, serta ulasan dan rating pembeli.
• Konten CMS & Promosi: Hero banner dinamis, produk unggulan (Hot Sale & Top Pick), serta Flash Sale dengan hitung mundur (countdown) dan harga diskon otomatis.
• Autentikasi Ganda: Login & registrasi manual (email/kata sandi) serta Single Sign-On (Google OAuth).
• Pengiriman & Multi-Alamat: Manajemen banyak alamat pengiriman dan kalkulasi ongkos kirim otomatis melalui integrasi API RajaOngkir.
• Pembayaran Terintegrasi: Pembayaran checkout dan aktivasi paket VIP menggunakan Xendit Sandbox (QRIS, Virtual Account, E-Wallet) dengan pembaruan status otomatis.
• VIP Membership, Poin & Voucher Wallet: Paket langganan VIP (Bulanan & Tahunan) dengan diskon khusus member, subsidi ongkir, pengganda poin loyalitas (1,5x / 2x), penukaran poin menjadi voucher diskon, serta dompet voucher (/account/vouchers).
• Pelacakan Pesanan, Retur & Ulasan: Halaman detail pesanan 3 tahap status (Belum Lunas → Diproses/Dikirim → Diterima/Selesai), pengajuan retur/komplain, serta pemberian ulasan produk per item pesanan.
• Hubungi Kami: Informasi kontak dinamis dari CMS beserta tombol konsultasi langsung ke WhatsApp.

2. Admin Dashboard (Sisi Pengelola)

• Manajemen Produk & Inventaris: Pengelolaan data produk kopi, varian kemasan, harga IDR, dan stok gudang.
• CMS & Konten Storefront: Pengaturan teks Hero Banner, label produk (Hot Sale / Top Pick), tautan media sosial, kontak, dan nomor WhatsApp tanpa mengubah kode.
• Manajemen Flash Sale & VIP: Pengaturan periode promo Flash Sale, diskon produk, serta pemantauan anggota VIP Membership.
• Broadcast Promo & Email Logs: Pengiriman email promo massal ke segmen pelanggan serta pencatatan riwayat notifikasi email otomatis (order, pembayaran, pengiriman, retur, abandoned cart).
• Otomatisasi Tugas Terjadwal (Scheduled Jobs): Pembatalan otomatis pesanan pending yang melewati batas waktu pembayaran beserta pengembalian stok.
• Reports & Analytics: Laporan ringkasan penjualan, pendapatan, status pesanan, inventaris stok, filter rentang tanggal, serta fitur ekspor data ke CSV.

Arsitektur & Teknologi

• Backend Engine: MedusaJS v2 (Node.js, TypeScript)
• Storefront Frontend: Next.js 14 (App Router, Tailwind CSS)
• Database: PostgreSQL
• Payment Gateway: Xendit API (Sandbox Mode)
• Shipping API: RajaOngkir API
• Authentication: Medusa Auth & Google OAuth 2.0

Cara Menjalankan Proyek Secara Lokal


Prasyarat

• Node.js v20 atau lebih baru
• PostgreSQL v15 atau lebih baru
• npm / pnpm

1. Clone Repository & Instal Dependensi

bash
git clone https://github.com/shellayollay/kopi-kelana-ecomerce.git
cd kopi-kelana-ecomerce
npm install
Gunakan kode dengan hati-hati.

2. Konfigurasi Environment Variables

Salin file .env dan .env.local (dari arsip konfigurasi terpisah) ke masing-masing direktori berikut:
• apps/backend/.env
• apps/storefront/.env.local

3. Setup Database & Akun Admin

bash
cd apps/backend
npx medusa db:migrate
npx medusa user -e admin@kopikelana.com -p supersecret
Gunakan kode dengan hati-hati.

4. Jalankan Server Backend & Storefront

Buka dua terminal terpisah dari direktori utama proyek:
Terminal 1 (Backend & Admin Dashboard — Port 9000):
bash
npm run dev -w @dtc/backend
Gunakan kode dengan hati-hati.
Terminal 2 (Storefront — Port 8000):
bash
npm run dev -w @dtc/storefront
Gunakan kode dengan hati-hati.
• URL Storefront: http://localhost:8000
• URL Admin Dashboard: http://localhost:9000/app