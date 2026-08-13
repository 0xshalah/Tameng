# Checklist UU PDP — {{project_name}}

UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi berlaku penuh sejak
Oktober 2024. Sanksi maksimal: 2% pendapatan tahunan (administratif) dan
pidana hingga 6 tahun.

Aplikasi ini menyimpan data pribadi: {{stores_personal_data}}

## Sebelum launch

- [ ] **Consent**: ada persetujuan eksplisit sebelum data dikumpulkan (checkbox, bukan asumsi).
- [ ] **Minimisasi**: hanya data yang benar-benar perlu yang dikumpulkan.
- [ ] **Hak akses & hapus**: pengguna bisa melihat dan meminta penghapusan datanya.
- [ ] **Tujuan terbatas**: data tidak dipakai di luar tujuan yang diumumkan.
- [ ] **Keamanan teknis**: enkripsi/RLS aktif — bukti konkret ada di schema.sql.
- [ ] **Kebijakan privasi**: halaman kebijakan privasi tersedia dan linknya mudah ditemukan.

## Jika terjadi kebocoran

- [ ] Notifikasi tertulis ke subjek data & otoritas maksimal **72 jam** sejak diketahui (Pasal 46).
- [ ] Isi notifikasi: data apa yang bocor, kapan & bagaimana, upaya penanganan.

Catatan: checklist ini panduan praktis untuk developer, bukan nasihat
hukum. Untuk produk dengan data sensitif, konsultasikan ke ahli.
