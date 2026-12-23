# Checklist entitas nama (dikerjakan sendiri)

Tujuan: Google mengenali **satu entitas**, yaitu **Abdul Kuyum Masalik** (merek tampil: Khoyum Masalik), lalu mengaitkannya dengan situs **https://www.abdulkuyummasalik.my.id**. Sinyal paling kuat adalah konsistensi di banyak tempat yang sah. Jangan membeli backlink, jangan membuat akun palsu atau spam direktori.

## Aturan penulisan
- Nama lengkap persis: **Abdul Kuyum Masalik**. Variasi yang sudah dipakai di situs dan boleh muncul di bio: "Khoyum Masalik", "Abdul Khoyum Masalik".
- Peran: **Software Engineer & IT Consultant IBM Maximo**. Kota: **Bogor**. Jangan mengarang data pribadi lain.
- Tautan selalu `https://www.abdulkuyummasalik.my.id` (dengan `www`, `https`).

## Daftar yang dipasang sendiri
- [ ] **LinkedIn**: nama tampil "Abdul Kuyum Masalik"; headline "Software Engineer & IT Consultant IBM Maximo | Bogor"; bagian Kontak → Situs web = URL di atas; bagian Pengalaman memuat PT Anagile Kharisma Utama dan KM DevWorks Agency; URL profil khusus (`/in/khoyummasalik`) sama dengan yang ada di situs.
- [ ] **GitHub**: *Name* = "Abdul Kuyum Masalik"; bio satu kalimat (peran + Bogor); kolom *Website* = URL di atas; foto yang sama dengan di situs.
- [ ] **README profil GitHub** (repositori `abdulkuyummasalik/abdulkuyummasalik`): satu paragraf perkenalan dengan nama lengkap, peran, kota, dan tautan ke situs.
- [ ] **Repositori publik**: pada tiap repositori yang boleh dipublikasikan, isi kolom *Website* dan deskripsi; di README sebutkan "oleh Abdul Kuyum Masalik" dengan tautan ke situs. Repositori portofolio ini juga memuat tautan situs.
- [ ] **Instagram**: bio memuat "Abdul Kuyum Masalik" + peran + tautan situs. Hanya dimasukkan ke situs bila akunnya memang ingin ditampilkan (saat ini sudah muncul di `sameAs`).
- [ ] **Akun Google / profil Google**: nama = "Abdul Kuyum Masalik". Bila ada **Google Business/Profile** untuk KM DevWorks, nama usaha persis sama dengan di situs, dengan alamat hanya bila memang ingin dipublikasikan.
- [ ] **KM DevWorks Agency** (LinkedIn Page, Instagram, dll.): nama agensi sama persis dengan di situs ("KM DEVWORKS AGENCY"), deskripsi menyebut pendiri "Abdul Kuyum Masalik", tautan ke situs.
- [ ] **Foto profil** sama di semua tempat (membantu pengenalan visual).
- [ ] **Email/tanda tangan email** dan **CV (PDF)**: nama lengkap + URL situs; di properti PDF isi *Title/Author* dengan nama lengkap.
- [ ] **Direktori developer yang wajar** (pilih yang benar-benar Anda pakai): Dev.to / Hashnode (untuk menerbitkan ulang artikel dengan canonical ke situs), Stack Overflow *About me*, Kaggle/Medium bila ada, komunitas lokal (mis. profil di meetup/komunitas developer Indonesia). Selalu isi nama lengkap + situs.
- [ ] **Artikel sendiri**: tulis artikel yang menautkan balik ke profil dan proyek lain di situs (tautan internal sudah ada di halaman artikel).
- [ ] **Setelah semua terpasang**: perbarui tautan sosial di `/admin/profil` (LinkedIn, GitHub, Instagram) agar `sameAs` di JSON-LD memuat hanya akun yang valid dan benar-benar milik Anda.

## Yang jangan dilakukan
- Membeli backlink, ikut skema tukar tautan, atau mengisi puluhan direktori sampah.
- Menulis nama dengan ejaan berbeda-beda di profil utama (pilih satu: "Abdul Kuyum Masalik").
- Menaruh data pribadi yang tidak ingin dipublikasikan (tanggal lahir, alamat rumah, nomor telepon pribadi).

## Cara memeriksa
- Jendela penyamaran: cari `"Abdul Kuyum Masalik"` (dengan tanda kutip). Lihat apakah LinkedIn, GitHub, dan situs muncul bersama.
- Rich Results Test pada beranda: Person harus memuat `sameAs` ke profil di atas.
- Ulangi tiap bulan; entitas biasanya terbentuk dalam hitungan minggu hingga bulan.
