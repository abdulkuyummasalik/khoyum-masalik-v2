// Artikel bawaan (sumber data untuk "Reset & isi ulang" di admin). Penanda fence kode ditulis "~~~" agar mudah
// ditulis di dalam template string; diubah menjadi ``` saat dimuat. Sampul: public/content/blog (dibuat oleh
// scripts/gen-content-images.mjs).
const md = (s) => s.replace(/^~~~/gm, "```").trim().split(/\n\n/);
const minutes = (paras) => `${Math.max(1, Math.round(paras.join(" ").split(/\s+/).length / 200))} min read`;

const raw = [
  {
    title: "Migrasi IBM Maximo 7 ke 9: Persiapan sebelum UAT",
    slug: "migrasi-ibm-maximo-7-ke-9-persiapan-uat",
    excerpt: "Apa yang perlu disiapkan sebelum UAT migrasi Maximo 7 ke MAS 9: inventaris kustomisasi, SIT, test case, data uji, dan pelatihan pengguna.",
    date: "18 Des 2026",
    tags: ["IBM Maximo", "Migrasi", "UAT"],
    content: md(`
Migrasi dari Maximo 7 ke IBM Maximo Application Suite (MAS) 9 jarang gagal karena fitur yang hilang. Yang lebih sering terjadi: UAT dimulai sebelum datanya siap, pengguna belum tahu apa yang berubah, dan tidak ada yang yakin apa yang harus dianggap "lulus". Catatan ini merangkum persiapan yang saya anggap paling menentukan sebelum UAT dimulai.

## Pisahkan SIT dan UAT

Keduanya sering dicampur, padahal tujuannya berbeda.

- **SIT (System Integration Test)** memastikan sistem berfungsi bersama sistem lain: integrasi dengan ERP, SSO, interface data, dan laporan. Pelaksananya tim teknis.
- **UAT (User Acceptance Test)** memastikan proses bisnis berjalan seperti yang dibutuhkan pengguna. Pelaksananya pengguna bisnis, bukan tim teknis.

Jalankan SIT lebih dulu. UAT di atas integrasi yang belum stabil hanya menghasilkan keluhan yang sebenarnya bug teknis.

## Inventarisasi kustomisasi dan integrasi

Buat daftar semua yang berbeda dari konfigurasi standar: automation script, class Java, aplikasi yang diubah, laporan, dan interface. Untuk tiap item catat tiga hal: apa fungsinya, siapa pemiliknya, dan apakah masih dipakai. Item yang sudah tidak dipakai tidak perlu dimigrasikan, dan itu mengurangi lingkup UAT.

## Susun test case dari proses bisnis

Test case yang baik mengikuti alur kerja nyata, bukan daftar menu. Contoh alurnya: permintaan kerja dibuat, disetujui, dikerjakan, lalu ditutup. Setiap test case memuat:

1. Prasyarat (peran pengguna dan data yang harus ada).
2. Langkah yang jelas dan bisa diulang.
3. Hasil yang diharapkan.
4. Kolom hasil, bukti (tangkapan layar), dan catatan.

## Siapkan data dan lingkungan uji

UAT harus memakai data yang menyerupai produksi, tetapi data pribadi perlu disamarkan. Pastikan hasil migrasi sudah diverifikasi: jumlah record, relasi antar-data, dan beberapa sampel yang dicek manual oleh pemilik proses. Kunci juga versi data selama UAT supaya hasil uji bisa dibandingkan.

## Latih pengguna sebelum UAT, bukan sesudahnya

Tampilan MAS 9 berbeda dari Maximo 7. Pengguna yang baru pertama kali melihat antarmuka saat UAT akan menguji "cara pakai", bukan "apakah sistem benar". Sesi pelatihan singkat berbasis skenario sebelum UAT membuat temuan lebih relevan.

## Tetapkan kriteria lulus sejak awal

Sepakati tertulis: berapa tingkat keparahan temuan yang boleh tersisa saat go-live, siapa yang menandatangani, dan bagaimana temuan dilacak sampai tertutup. Tanpa itu, UAT tidak punya titik selesai.

## Checklist singkat

- SIT selesai dan stabil.
- Daftar kustomisasi dan integrasi sudah ditinjau.
- Test case disusun per proses bisnis dan disetujui pemilik proses.
- Data uji diverifikasi dan dikunci.
- Pengguna sudah mendapat pelatihan dasar.
- Kriteria lulus dan penanggung jawab tanda tangan sudah disepakati.
`),
  },
  {
    title: "Migrasi Backend Laravel ke Go (Echo) Secara Bertahap",
    slug: "migrasi-backend-laravel-ke-go-echo-bertahap",
    excerpt: "Strategi memindahkan backend dari Laravel ke Go (Echo) per modul: routing bertahap, kontrak API, data bersama, dan rencana mundur.",
    date: "4 Des 2026",
    tags: ["Backend", "Go", "Laravel"],
    content: md(`
Menulis ulang seluruh backend sekaligus berisiko: fitur lama harus tetap jalan, tim tetap harus merilis fitur baru, dan satu kesalahan bisa menjatuhkan semuanya. Pendekatan yang lebih aman adalah memindahkan satu modul sekali jalan sambil menjaga aplikasi tetap berjalan. Berikut pola yang saya pakai saat memindahkan backend aplikasi production dari Laravel ke Go dengan framework Echo.

## Mulai dari kontrak API

Sebelum menulis kode Go, dokumentasikan perilaku endpoint yang ada: path, metode, parameter, bentuk respons, dan kode error. Swagger/OpenAPI cocok untuk ini. Dokumen itu menjadi kontrak: endpoint Go dianggap benar bila jawabannya sama dengan versi Laravel.

## Arahkan trafik per rute

Letakkan reverse proxy di depan kedua layanan, lalu pindahkan rute satu per satu.

~~~nginx
location /api/inventaris/ {
    proxy_pass http://backend_go;
}
location /api/ {
    proxy_pass http://backend_laravel;
}
~~~

Rute yang belum dipindah tetap dilayani Laravel. Bila ada masalah, mengembalikan rute ke Laravel cukup dengan mengubah satu baris konfigurasi.

## Pakai database yang sama dulu

Jangan memindahkan arsitektur dan skema data dalam satu langkah. Di tahap awal, layanan Go membaca dan menulis ke database yang sama dengan Laravel. Perubahan skema dikerjakan terpisah, setelah modulnya stabil. Satu hal yang harus disepakati: siapa yang memegang migrasi skema, agar tidak ada dua sistem yang saling menimpa.

## Struktur proyek Go yang mudah dirawat

Pisahkan lapisan handler (HTTP), service (aturan bisnis), dan repository (akses data). Echo menangani routing dan middleware, sedangkan logika bisnis tetap bersih dari detail HTTP.

~~~go
e := echo.New()
e.Use(middleware.Recover(), middleware.RequestID())
e.GET("/api/inventaris", h.Daftar)
e.POST("/api/inventaris", h.Buat)
~~~

## Uji kesetaraan, bukan hanya fungsi

Untuk tiap endpoint yang dipindah, jalankan permintaan yang sama ke Laravel dan Go, lalu bandingkan respons: status, struktur JSON, dan urutan data. Selisih kecil seperti format tanggal atau pembulatan angka sering lolos dari uji fungsi biasa, tetapi merusak klien.

## Pantau dan siapkan rencana mundur

Catat latensi dan tingkat error per rute sebelum dan sesudah pemindahan. Rilis ke sebagian trafik lebih dulu bila memungkinkan. Pindahkan modul berikutnya hanya setelah modul sebelumnya stabil.

## Ringkasnya

- Kontrak API ditulis dulu.
- Trafik dipindah per rute lewat proxy.
- Database dipakai bersama pada tahap awal.
- Hasil Go dibandingkan langsung dengan hasil Laravel.
- Setiap langkah bisa dibatalkan dengan cepat.
`),
  },
  {
    title: "RBAC dan Audit Trail untuk Sistem Operasional",
    slug: "rbac-dan-audit-trail-sistem-operasional",
    excerpt: "Merancang kontrol akses berbasis peran dan jejak audit pada sistem operasional: izin per aksi, middleware, dan tabel audit yang tidak bisa diubah.",
    date: "20 Nov 2026",
    tags: ["Keamanan", "Backend", "PostgreSQL"],
    content: md(`
Pada sistem operasional seperti pengelolaan produksi, logistik, SDM, dan keuangan, dua pertanyaan selalu muncul: siapa yang boleh melakukan apa, dan siapa yang melakukan apa. Yang pertama dijawab RBAC (role-based access control), yang kedua audit trail.

## Izin per aksi, peran sebagai kumpulan izin

Hindari pengecekan seperti "jika pengguna adalah admin". Lebih fleksibel bila setiap aksi punya izin sendiri dengan format \`sumber:aksi\`, misalnya \`stok:ubah\` atau \`pengguna:hapus\`. Peran hanyalah kumpulan izin, sehingga peran baru bisa dibuat tanpa mengubah kode.

## Tolak secara default

Bila sebuah rute tidak mendeklarasikan izin yang dibutuhkan, perlakukan sebagai terlarang. Dengan begitu rute baru yang lupa diberi izin tidak terbuka tanpa sengaja.

## Tegakkan di server

Menyembunyikan tombol di antarmuka hanya soal tampilan. Penegakan yang sebenarnya harus ada di server, misalnya sebagai middleware:

~~~go
func Wajib(izin string) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			u, ok := c.Get("user").(*Pengguna)
			if !ok || !u.Bisa(izin) {
				return echo.NewHTTPError(http.StatusForbidden, "akses ditolak")
			}
			return next(c)
		}
	}
}
~~~

## Rancang tabel audit

Catat apa yang cukup untuk menjawab pertanyaan investigasi: pelaku, aksi, objek, waktu, dan nilai sebelum serta sesudah.

~~~sql
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_id BIGINT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  before JSONB,
  after JSONB,
  request_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
~~~

## Prinsip jejak audit

- **Hanya tambah, jangan ubah.** Berikan aplikasi izin INSERT saja pada tabel ini.
- **Catat di transaksi yang sama** dengan perubahan datanya, agar tidak ada perubahan tanpa jejak.
- **Jangan simpan rahasia.** Kata sandi, token, dan data sensitif harus disaring sebelum masuk ke kolom \`before\` dan \`after\`.
- **Sertakan ID permintaan** supaya satu aksi pengguna bisa ditelusuri lintas log.

## Uji yang penting

Tulis uji untuk matriks peran dan izin: setiap peran hanya boleh melakukan aksi yang seharusnya, dan setiap aksi sensitif menghasilkan satu baris audit. Uji seperti ini murah, tetapi menangkap celah akses sebelum sampai ke pengguna.
`),
  },
  {
    title: "Presensi Wajah dan Lokasi di Web dengan Face-API dan Leaflet",
    slug: "presensi-wajah-dan-lokasi-face-api-leaflet",
    excerpt: "Cara kerja presensi berbasis pengenalan wajah dan geolokasi di web, plus batasannya: akurasi, spoofing, privasi, dan peran verifikasi di server.",
    date: "6 Nov 2026",
    tags: ["Frontend", "JavaScript", "Geolokasi"],
    content: md(`
Presensi yang memeriksa wajah dan lokasi bisa dibangun langsung di browser. Face-API (berbasis TensorFlow.js) mendeteksi dan membandingkan wajah, sedangkan Leaflet menampilkan peta dan area absen. Catatan ini menjelaskan alurnya dan, yang sama pentingnya, batasannya.

## Alur dasar

1. Minta izin kamera dan lokasi.
2. Deteksi wajah dari video.
3. Bandingkan dengan data wajah yang terdaftar.
4. Hitung jarak lokasi pengguna ke titik absen.
5. Bila keduanya lolos, kirim ke server.

## Membandingkan wajah

Face-API mengubah wajah menjadi deskriptor numerik. Dua wajah dianggap sama bila jarak Euclidean-nya kecil.

~~~js
const hasil = await faceapi
  .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
  .withFaceLandmarks()
  .withFaceDescriptor();
if (!hasil) return; // wajah tidak terdeteksi
const jarak = faceapi.euclideanDistance(hasil.descriptor, terdaftar);
const cocok = jarak < 0.6;
~~~

Nilai ambang 0,6 hanyalah titik awal. Sesuaikan dengan data nyata supaya keseimbangan antara salah tolak dan salah terima sesuai kebutuhan.

## Memeriksa lokasi

Geolokasi browser membutuhkan HTTPS dan izin pengguna. Jarak ke titik absen dihitung dengan rumus haversine.

~~~js
function jarakMeter(a, b) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
~~~

Leaflet cukup dipakai untuk menampilkan posisi pengguna dan lingkaran area absen agar pengguna paham mengapa absennya ditolak.

## Batasan yang harus diakui

- **Klien bisa dimanipulasi.** Lokasi dan hasil pencocokan wajah dari browser bisa dipalsukan. Server harus memverifikasi ulang apa yang bisa diverifikasi, mencatat waktu server, dan menandai data yang janggal.
- **Foto bisa menipu pencocokan wajah** bila tidak ada pemeriksaan keaslian (liveness). Untuk kebutuhan yang ketat, tambahkan tantangan seperti berkedip atau menoleh.
- **Akurasi GPS bervariasi**, terutama di dalam gedung. Beri toleransi radius dan tampilkan nilai akurasinya.

## Privasi

Wajah termasuk data pribadi. Simpan deskriptor, bukan foto, bila memungkinkan. Beri tahu pengguna apa yang disimpan dan untuk apa, dan batasi siapa yang bisa mengaksesnya.
`),
  },
  {
    title: "Menghindari Query N+1 di Laravel dengan Eager Loading",
    slug: "menghindari-query-n-plus-1-eager-loading-laravel",
    excerpt: "Mengenali dan memperbaiki masalah query N+1 di Laravel: with(), withCount(), dan cara membuat Laravel memperingatkan lazy loading saat pengembangan.",
    date: "23 Okt 2026",
    tags: ["Laravel", "Performa", "Database"],
    content: md(`
Query N+1 adalah masalah performa klasik di aplikasi berbasis ORM. Satu query mengambil daftar data, lalu setiap item memicu query tambahan untuk relasinya. Pada 100 item, itu menjadi 101 query. Saya menemukan pola ini saat mengerjakan halaman pencarian properti kos, dan memperbaikinya jauh lebih mudah daripada yang saya kira.

## Seperti apa N+1

~~~php
$kosList = Kos::all(); // 1 query
foreach ($kosList as $kos) {
    echo $kos->fasilitas->count(); // 1 query per kos
}
~~~

Kode ini terlihat wajar dan berjalan benar. Masalahnya baru terasa saat data bertambah.

## Perbaikan: eager loading

Muat relasi di awal dengan \`with()\`. Laravel menjalankan satu query tambahan per relasi, berapa pun jumlah barisnya.

~~~php
$kosList = Kos::with(['fasilitas', 'foto'])->get(); // 3 query
~~~

Bila yang dibutuhkan hanya jumlahnya, \`withCount()\` lebih ringan karena tidak memuat seluruh relasi.

~~~php
$kosList = Kos::withCount('fasilitas')->get();
// akses: $kos->fasilitas_count
~~~

## Buat Laravel memperingatkan

Laravel dapat melempar pengecualian saat terjadi lazy loading, sehingga masalah ketahuan di tahap pengembangan. Aktifkan hanya di luar produksi:

~~~php
// AppServiceProvider::boot()
Model::preventLazyLoading(! $this->app->isProduction());
~~~

## Cara mendeteksi

- Hitung jumlah query per halaman dengan Laravel Debugbar atau Telescope.
- Perhatikan query yang sama persis berulang, hanya berbeda nilai ID.
- Uji dengan data yang cukup banyak. Dengan 5 baris, N+1 hampir tidak terasa.

## Hal lain yang perlu diperhatikan

- Eager loading yang berlebihan juga boros. Muat hanya relasi yang benar-benar ditampilkan.
- Pada relasi bersarang gunakan notasi titik, misalnya \`with('pemilik.kontak')\`.
- Batasi kolom yang diambil dengan \`select()\` bila tabelnya lebar.
- Tambahkan indeks pada kolom kunci asing agar query relasi tetap cepat.
`),
  },
];

export const posts = raw.map((p, i) => ({ id: i + 1, ...p, image: `/content/blog/${p.slug}.webp`, readTime: minutes(p.content), url: "#" }));
