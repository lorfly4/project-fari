# AGENTS.md

## Proyek
Website cerita animasi interaktif mitigasi bencana untuk anak. 7 cerita, masing-masing 3 bagian (sebelum, saat, sesudah), 21 soal. Seluruh teks antarmuka berbahasa Indonesia yang sederhana.

## Stack
Node.js 20+, Express.js 4, template EJS, JavaScript biasa (ES modules) di peramban, CSS biasa. Tes dengan `node:test` dan `supertest`. Tanpa basis data, akun, atau framework frontend.

## Perintah
Buat skrip berikut di `package.json` (`"type": "module"`), lalu jalankan `npm test` sebelum menyatakan tugas selesai.
- `npm start`: `node src/server.js` (port dari `PORT`, bawaan 3000)
- `npm run dev`: `node --watch src/server.js`
- `npm test`: `node --test`

## Struktur
```
src/
  server.js              # app.listen
  app.js                 # membuat dan mengekspor app Express (dipakai tes)
  routes/pages.js        # rute halaman
  routes/api.js          # rute API
  data/stories.json      # satu-satunya sumber teks cerita
views/                   # EJS: layout, beranda, cerita, pemutar, selesai, darurat, panduan, 404
public/
  css/styles.css
  js/mesinCerita.js      # fungsi murni alur pemutar (dipakai peramban dan tes)
  js/pemutar.js          # menghubungkan mesin ke DOM
  js/progres.js          # localStorage
  media/                 # <idCerita>-<fase>.mp4
test/
```

## Rute halaman
`/`, `/cerita`, `/cerita/:id`, `/cerita/:id/selesai`, `/darurat`, `/panduan`. Id tidak dikenal menghasilkan halaman 404 yang ramah anak.

## API (JSON)
- `GET /api/cerita`: daftar `{ id, judul, subjudul }`
- `GET /api/cerita/:id`: satu cerita lengkap; 404 `{ "error": "Cerita tidak ditemukan" }` bila id tidak ada
- `GET /api/darurat`: daftar nomor darurat

Pemutar mengambil cerita dari `/api/cerita/:id`. Jawaban diperiksa di peramban.

## Bentuk data
```js
/** @typedef {"sebelum"|"saat"|"sesudah"} Fase */
/** @typedef {{ pertanyaan: string, pilihan: {id: "A"|"B"|"C", teks: string}[], jawaban: "A"|"B"|"C", penjelasan: string }} Soal */
/** @typedef {{ fase: Fase, judulFase: string, animasi: string, dialog: {tokoh: string, teks: string}[], soal: Soal, media?: string }} Bagian */
/** @typedef {{ id: string, judul: string, subjudul: string, bagian: Bagian[] }} Cerita */
```

## Alur pemutar
Status: `putar -> jeda -> penjelasan(salah|benar)`.
- salah: tampilkan penjelasan, tombol "Coba lagi" kembali ke `jeda`. Jangan tandai pilihan yang benar.
- benar: tampilkan penjelasan, tombol "Lanjut" ke bagian berikutnya, atau ke halaman selesai setelah bagian ketiga.
- Soal tidak bisa dilewati. Tanpa batas percobaan, waktu, atau pengurangan nilai.
- Logika ini berupa fungsi murni di `public/js/mesinCerita.js` dan wajib diuji.

## Media
Jika `media` kosong, tampilkan ilustrasi pengganti berisi teks `animasi` dan tombol "Lihat soal". Jika ada video, soal muncul saat video selesai. Dialog selalu tampil sebagai teks. Tidak ada suara yang diputar otomatis.

## Aksesibilitas dan tampilan
- Mobile-first; tombol minimal 48x48 px; bisa dipakai dengan keyboard. Halaman tetap terbaca tanpa JavaScript, kecuali pemutar.
- Benar/salah memakai ikon dan teks, bukan warna saja. Umpan balik diumumkan lewat `aria-live`.
- Hormati `prefers-reduced-motion`. Kontras minimal WCAG AA.

## Privasi
Jangan kumpulkan data pribadi. Tanpa iklan, analitik, atau pelacak. Progres hanya di `localStorage`, dibungkus try/catch. Jangan mencatat data pengguna di log server. Pasang `helmet` untuk header keamanan.

## Aturan konten
- Salin teks dari JSON di bawah apa adanya. Jangan menambah atau mengubah saran keselamatan tanpa persetujuan pemilik proyek.
- Nomor darurat: 112 dan 113, tampil di `/darurat` dan halaman selesai.

## Selesai jika
- Ketujuh cerita bisa dimainkan dari awal sampai penutup.
- Tes `supertest` memastikan: semua rute halaman dan API merespons (200, atau 404 sesuai aturan), 7 cerita, 3 bagian berurutan per cerita, 3 pilihan per soal, `jawaban` cocok dengan salah satu pilihan.
- Tes `mesinCerita.js` mencakup alur salah, coba lagi, benar, dan selesai.
- `npm test` bersih dan `npm start` berjalan.

## Konten: salin ke `src/data/stories.json`
```json
{
 "tokoh": [
  "Rani (9 tahun)",
  "Bimo (adik Rani, 7 tahun)",
  "Ibu",
  "Ayah",
  "Bu Sari (guru)",
  "Pipit (burung pemandu)"
 ],
 "nomorDarurat": [
  {
   "nomor": "112",
   "label": "Panggilan darurat"
  },
  {
   "nomor": "113",
   "label": "Pemadam kebakaran"
  }
 ],
 "penutup": {
  "animasi": "Pipit terbang di atas Rani dan Bimo yang tersenyum sambil membawa tas siaga.",
  "tokoh": "Pipit",
  "teks": "Siap sebelum, tenang saat, hati-hati sesudah. Kamu hebat!"
 },
 "cerita": [
  {
   "id": "gempa",
   "judul": "Gempa bumi",
   "subjudul": "Goyangan di kelas Rani",
   "bagian": [
    {
     "fase": "sebelum",
     "judulFase": "Sebelum gempa",
     "animasi": "Pagi cerah di sekolah. Pipit hinggap di jendela. Bu Sari menunjuk denah evakuasi dan lemari yang dipaku ke dinding.",
     "dialog": [
      {
       "tokoh": "Narasi",
       "teks": "Gempa bisa datang tiba-tiba. Karena itu, kelas Rani bersiap sejak sekarang."
      },
      {
       "tokoh": "Bu Sari",
       "teks": "Anak-anak, kenali jalan keluar dan titik kumpul kita di lapangan."
      }
     ],
     "soal": {
      "pertanyaan": "Apa yang sebaiknya dilakukan sebelum gempa?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Menaruh barang berat di rak paling atas"
       },
       {
        "id": "B",
        "teks": "Mengetahui jalan keluar dan titik kumpul"
       },
       {
        "id": "C",
        "teks": "Menunggu sampai gempa terjadi"
       }
      ],
      "jawaban": "B",
      "penjelasan": "Kalau sudah tahu jalannya, kita tidak bingung saat keadaan darurat."
     }
    },
    {
     "fase": "saat",
     "judulFase": "Saat gempa",
     "animasi": "Meja bergoyang, lampu berayun, buku jatuh. Bimo di kelas sebelah tampak ingin berlari.",
     "dialog": [
      {
       "tokoh": "Rani",
       "teks": "Gempa! Merunduk, lindungi kepala, pegang kaki meja!"
      }
     ],
     "soal": {
      "pertanyaan": "Kamu di dalam kelas dan lantai bergoyang. Apa yang kamu lakukan?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Berlari secepatnya ke pintu"
       },
       {
        "id": "B",
        "teks": "Berdiri di dekat jendela"
       },
       {
        "id": "C",
        "teks": "Berlindung di bawah meja yang kuat sambil memegang kakinya"
       }
      ],
      "jawaban": "C",
      "penjelasan": "Berlari saat guncangan bisa membuat kita jatuh atau tertimpa benda."
     }
    },
    {
     "fase": "sesudah",
     "judulFase": "Sesudah gempa",
     "animasi": "Goyangan berhenti. Anak-anak berbaris keluar sambil melindungi kepala dengan tas, lalu berkumpul di lapangan.",
     "dialog": [
      {
       "tokoh": "Bu Sari",
       "teks": "Jalan, jangan berlari. Jauhi tembok retak. Gempa susulan bisa datang."
      }
     ],
     "soal": {
      "pertanyaan": "Setelah guncangan berhenti, apa tindakan yang tepat?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Keluar dengan tertib menuju titik kumpul"
       },
       {
        "id": "B",
        "teks": "Kembali masuk untuk mengambil mainan"
       },
       {
        "id": "C",
        "teks": "Turun memakai lift"
       }
      ],
      "jawaban": "A",
      "penjelasan": "Bangunan mungkin rusak, jadi tunggu di tempat terbuka sampai dinyatakan aman."
     }
    }
   ]
  },
  {
   "id": "tsunami",
   "judul": "Tsunami",
   "subjudul": "Lari ke bukit",
   "bagian": [
    {
     "fase": "sebelum",
     "judulFase": "Sebelum tsunami",
     "animasi": "Desa pantai. Ayah dan Rani berjalan mengikuti rambu jalur evakuasi menuju bukit.",
     "dialog": [
      {
       "tokoh": "Ayah",
       "teks": "Rumah kita dekat laut. Kita harus hafal jalan ke tempat tinggi."
      }
     ],
     "soal": {
      "pertanyaan": "Untuk apa kita mengenali rambu jalur evakuasi?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Supaya tahu arah menyelamatkan diri"
       },
       {
        "id": "B",
        "teks": "Supaya tahu tempat memancing"
       },
       {
        "id": "C",
        "teks": "Hanya sebagai hiasan jalan"
       }
      ],
      "jawaban": "A",
      "penjelasan": "Rambu menunjukkan jalan menuju tempat yang lebih aman."
     }
    },
    {
     "fase": "saat",
     "judulFase": "Saat ada tanda tsunami",
     "animasi": "Tanah berguncang lama. Air laut surut jauh, ikan menggelepar. Bimo menunjuk ikan, Pipit berkicau keras.",
     "dialog": [
      {
       "tokoh": "Narasi",
       "teks": "Gempa kuat atau lama di pantai adalah peringatan. Jangan menunggu sirene."
      },
      {
       "tokoh": "Ayah",
       "teks": "Jangan ke pantai! Ke bukit sekarang!"
      }
     ],
     "soal": {
      "pertanyaan": "Kamu di pantai, ada gempa lama, lalu air laut surut. Apa yang kamu lakukan?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Mengambil ikan di pantai"
       },
       {
        "id": "B",
        "teks": "Segera pergi ke tempat tinggi"
       },
       {
        "id": "C",
        "teks": "Merekam air laut dari dekat"
       }
      ],
      "jawaban": "B",
      "penjelasan": "Tsunami bisa datang sangat cepat. Air surut tidak selalu terjadi, jadi gempanya saja sudah cukup untuk mengungsi."
     }
    },
    {
     "fase": "sesudah",
     "judulFase": "Sesudah tsunami",
     "animasi": "Keluarga duduk di bukit bersama warga. Radio menyala. Ombak datang lebih dari sekali.",
     "dialog": [
      {
       "tokoh": "Ibu",
       "teks": "Kita tunggu kabar resmi. Gelombang berikutnya masih bisa datang."
      }
     ],
     "soal": {
      "pertanyaan": "Kapan kita boleh pulang?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Setelah gelombang pertama lewat"
       },
       {
        "id": "B",
        "teks": "Saat kita sudah bosan"
       },
       {
        "id": "C",
        "teks": "Setelah petugas menyatakan aman"
       }
      ],
      "jawaban": "C",
      "penjelasan": "Gelombang pertama belum tentu yang terbesar."
     }
    }
   ]
  },
  {
   "id": "banjir",
   "judul": "Banjir",
   "subjudul": "Hujan tak kunjung berhenti",
   "bagian": [
    {
     "fase": "sebelum",
     "judulFase": "Sebelum banjir",
     "animasi": "Selokan penuh sampah. Rani dan Bimo membantu Ibu membersihkannya, lalu menyimpan rapor dalam plastik di lemari atas.",
     "dialog": [
      {
       "tokoh": "Ibu",
       "teks": "Selokan yang bersih membantu air mengalir. Barang penting kita taruh di tempat tinggi."
      }
     ],
     "soal": {
      "pertanyaan": "Mana yang membantu mencegah banjir?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Membuang sampah ke sungai"
       },
       {
        "id": "B",
        "teks": "Membuang sampah pada tempatnya"
       },
       {
        "id": "C",
        "teks": "Menutup selokan dengan papan dan sampah"
       }
      ],
      "jawaban": "B",
      "penjelasan": "Sampah menyumbat aliran air."
     }
    },
    {
     "fase": "saat",
     "judulFase": "Saat banjir",
     "animasi": "Air masuk ke rumah. Ayah mematikan listrik. Keluarga naik ke tempat tinggi. Bola Bimo hanyut.",
     "dialog": [
      {
       "tokoh": "Bimo",
       "teks": "Bolaku! Aku mau berenang mengambilnya."
      },
      {
       "tokoh": "Rani",
       "teks": "Jangan, Bimo! Arusnya bisa deras dan airnya kotor."
      }
     ],
     "soal": {
      "pertanyaan": "Apa yang harus Bimo lakukan?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Tetap di tempat tinggi bersama orang dewasa"
       },
       {
        "id": "B",
        "teks": "Berenang mengejar bola"
       },
       {
        "id": "C",
        "teks": "Menyentuh colokan listrik yang basah"
       }
      ],
      "jawaban": "A",
      "penjelasan": "Banjir bisa membawa arus, kotoran, dan bahaya listrik."
     }
    },
    {
     "fase": "sesudah",
     "judulFase": "Sesudah banjir",
     "animasi": "Air surut, lantai berlumpur. Orang dewasa memeriksa listrik dan membersihkan rumah. Anak-anak mencuci tangan.",
     "dialog": [
      {
       "tokoh": "Ibu",
       "teks": "Minum air bersih yang sudah dimasak. Hati-hati, ular bisa bersembunyi di sisa banjir."
      }
     ],
     "soal": {
      "pertanyaan": "Apa yang penting dilakukan setelah banjir?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Langsung menyalakan semua alat listrik"
       },
       {
        "id": "B",
        "teks": "Bermain di lumpur"
       },
       {
        "id": "C",
        "teks": "Mencuci tangan dan minum air bersih"
       }
      ],
      "jawaban": "C",
      "penjelasan": "Ini membantu mencegah penyakit."
     }
    }
   ]
  },
  {
   "id": "longsor",
   "judul": "Tanah longsor",
   "subjudul": "Suara dari lereng",
   "bagian": [
    {
     "fase": "sebelum",
     "judulFase": "Sebelum longsor",
     "animasi": "Rumah nenek di kaki bukit. Hujan lama. Rani melihat retakan tanah, pohon miring, dan air selokan mendadak keruh.",
     "dialog": [
      {
       "tokoh": "Rani",
       "teks": "Nek, tanahnya retak dan pohonnya miring!"
      }
     ],
     "soal": {
      "pertanyaan": "Mana tanda bahaya longsor?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Langit biru dan cerah"
       },
       {
        "id": "B",
        "teks": "Retakan di lereng dan pohon mulai miring"
       },
       {
        "id": "C",
        "teks": "Bunga bermekaran"
       }
      ],
      "jawaban": "B",
      "penjelasan": "Segera beri tahu orang dewasa dan menjauh dari lereng."
     }
    },
    {
     "fase": "saat",
     "judulFase": "Saat longsor",
     "animasi": "Terdengar gemuruh. Tanah meluncur. Nenek menggandeng Rani menjauh ke samping.",
     "dialog": [
      {
       "tokoh": "Nenek",
       "teks": "Lari ke samping, menjauhi jalur tanah!"
      }
     ],
     "soal": {
      "pertanyaan": "Ke mana sebaiknya berlari?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Ke samping, menjauhi jalur longsoran"
       },
       {
        "id": "B",
        "teks": "Ke bawah, searah longsoran"
       },
       {
        "id": "C",
        "teks": "Ke atas lereng yang bergerak"
       }
      ],
      "jawaban": "A",
      "penjelasan": "Longsoran meluncur ke bawah dengan cepat. Jika tidak sempat lari, meringkuk dan lindungi kepala."
     }
    },
    {
     "fase": "sesudah",
     "judulFase": "Sesudah longsor",
     "animasi": "Warga berkumpul di tempat aman. Petugas memasang garis pembatas. Hujan masih rintik.",
     "dialog": [
      {
       "tokoh": "Petugas",
       "teks": "Jangan mendekat. Longsor susulan masih bisa terjadi."
      }
     ],
     "soal": {
      "pertanyaan": "Apa yang kamu lakukan setelah longsor?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Bermain di atas timbunan tanah"
       },
       {
        "id": "B",
        "teks": "Pulang sendiri mengambil barang"
       },
       {
        "id": "C",
        "teks": "Tetap di tempat aman dan melapor jika ada orang hilang"
       }
      ],
      "jawaban": "C",
      "penjelasan": "Biarkan petugas terlatih yang melakukan pencarian."
     }
    }
   ]
  },
  {
   "id": "gunung-meletus",
   "judul": "Gunung meletus",
   "subjudul": "Gunung sedang batuk",
   "bagian": [
    {
     "fase": "sebelum",
     "judulFase": "Sebelum meletus",
     "animasi": "Gunung mengeluarkan asap tipis. Bu Sari menampilkan empat tingkat: Normal, Waspada, Siaga, Awas. Keluarga menyiapkan tas siaga dan masker.",
     "dialog": [
      {
       "tokoh": "Bu Sari",
       "teks": "Kita ikuti informasi resmi. Awas adalah tingkat tertinggi."
      }
     ],
     "soal": {
      "pertanyaan": "Apa yang perlu ada di tas siaga?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Masker, air minum, senter, dan obat"
       },
       {
        "id": "B",
        "teks": "Semua mainan"
       },
       {
        "id": "C",
        "teks": "Televisi"
       }
      ],
      "jawaban": "A",
      "penjelasan": "Isi tas dengan barang yang penting dan mudah dibawa."
     }
    },
    {
     "fase": "saat",
     "judulFase": "Saat meletus",
     "animasi": "Abu turun, langit gelap. Keluarga memakai masker, kacamata, dan baju lengan panjang, lalu mengungsi menjauhi sungai.",
     "dialog": [
      {
       "tokoh": "Ayah",
       "teks": "Ikuti jalur evakuasi. Jauhi sungai karena lahar bisa lewat di sana."
      }
     ],
     "soal": {
      "pertanyaan": "Bagaimana melindungi diri dari abu?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Membuka mulut lebar-lebar"
       },
       {
        "id": "B",
        "teks": "Memakai masker dan pelindung mata"
       },
       {
        "id": "C",
        "teks": "Bermain di luar"
       }
      ],
      "jawaban": "B",
      "penjelasan": "Abu bisa mengganggu pernapasan dan mata."
     }
    },
    {
     "fase": "sesudah",
     "judulFase": "Sesudah meletus",
     "animasi": "Posko pengungsian. Kemudian orang dewasa membersihkan abu tebal dari atap, anak-anak tetap memakai masker.",
     "dialog": [
      {
       "tokoh": "Ibu",
       "teks": "Kita pulang hanya kalau petugas bilang aman."
      }
     ],
     "soal": {
      "pertanyaan": "Mengapa abu di atap perlu dibersihkan orang dewasa?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Agar atap berwarna lain"
       },
       {
        "id": "B",
        "teks": "Untuk dijadikan mainan"
       },
       {
        "id": "C",
        "teks": "Abu yang tebal itu berat dan bisa merobohkan atap"
       }
      ],
      "jawaban": "C",
      "penjelasan": "Apalagi jika abunya basah terkena hujan."
     }
    }
   ]
  },
  {
   "id": "kebakaran",
   "judul": "Kebakaran",
   "subjudul": "Asap di dapur",
   "bagian": [
    {
     "fase": "sebelum",
     "judulFase": "Sebelum kebakaran",
     "animasi": "Bimo menemukan korek api di meja. Rani menyerahkannya kepada Ibu. Keluarga menggambar dua jalan keluar rumah.",
     "dialog": [
      {
       "tokoh": "Rani",
       "teks": "Korek api bukan mainan, Bimo."
      }
     ],
     "soal": {
      "pertanyaan": "Kamu menemukan korek api. Apa yang dilakukan?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Mencoba menyalakannya"
       },
       {
        "id": "B",
        "teks": "Menyimpannya di bawah kasur"
       },
       {
        "id": "C",
        "teks": "Memberikannya kepada orang dewasa"
       }
      ],
      "jawaban": "C",
      "penjelasan": "Api kecil bisa cepat membesar."
     }
    },
    {
     "fase": "saat",
     "judulFase": "Saat kebakaran",
     "animasi": "Asap memenuhi ruangan. Rani menutup hidung dengan kain dan merangkak. Bimo ingin bersembunyi di bawah tempat tidur.",
     "dialog": [
      {
       "tokoh": "Rani",
       "teks": "Jangan sembunyi! Merangkak keluar, ikuti aku! Kebakaran! Tolong!"
      }
     ],
     "soal": {
      "pertanyaan": "Bagaimana cara keluar saat ada asap?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Merunduk atau merangkak sambil menutup hidung"
       },
       {
        "id": "B",
        "teks": "Berdiri tegak dan berjalan pelan"
       },
       {
        "id": "C",
        "teks": "Bersembunyi di lemari"
       }
      ],
      "jawaban": "A",
      "penjelasan": "Udara di dekat lantai lebih bersih."
     }
    },
    {
     "fase": "sesudah",
     "judulFase": "Sesudah kebakaran",
     "animasi": "Keluarga berkumpul di luar. Ayah menelepon pemadam di 113. Ibu mengaliri tangan Ayah yang melepuh dengan air mengalir.",
     "dialog": [
      {
       "tokoh": "Ibu",
       "teks": "Jangan masuk lagi. Luka bakar kita dinginkan dengan air mengalir, bukan odol."
      }
     ],
     "soal": {
      "pertanyaan": "Mainanmu tertinggal di dalam rumah. Apa yang dilakukan?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Masuk cepat-cepat"
       },
       {
        "id": "B",
        "teks": "Tetap di luar dan memberi tahu petugas"
       },
       {
        "id": "C",
        "teks": "Menyuruh adik mengambilnya"
       }
      ],
      "jawaban": "B",
      "penjelasan": "Keselamatan lebih penting daripada barang."
     }
    }
   ]
  },
  {
   "id": "puting-beliung",
   "judul": "Angin puting beliung",
   "subjudul": "Awan gelap di lapangan",
   "bagian": [
    {
     "fase": "sebelum",
     "judulFase": "Sebelum puting beliung",
     "animasi": "Udara gerah, awan hitam menjulang. Ayah memangkas dahan rapuh. Rani berhenti bermain layang-layang.",
     "dialog": [
      {
       "tokoh": "Narasi",
       "teks": "Awan gelap yang tinggi bisa menjadi tanda cuaca berbahaya."
      }
     ],
     "soal": {
      "pertanyaan": "Langit mendadak gelap dan angin makin kencang. Apa yang dilakukan?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Terus bermain layang-layang"
       },
       {
        "id": "B",
        "teks": "Segera masuk ke bangunan yang kokoh"
       },
       {
        "id": "C",
        "teks": "Berteduh di bawah pohon besar"
       }
      ],
      "jawaban": "B",
      "penjelasan": "Pohon bisa tumbang atau tersambar petir."
     }
    },
    {
     "fase": "saat",
     "judulFase": "Saat puting beliung",
     "animasi": "Pusaran angin di kejauhan, seng beterbangan. Keluarga menjauhi jendela dan melindungi kepala.",
     "dialog": [
      {
       "tokoh": "Ibu",
       "teks": "Menjauh dari jendela! Lindungi kepala!"
      }
     ],
     "soal": {
      "pertanyaan": "Di mana tempat yang lebih aman di dalam rumah?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Di ruang tengah, jauh dari jendela"
       },
       {
        "id": "B",
        "teks": "Di depan jendela kaca"
       },
       {
        "id": "C",
        "teks": "Di teras"
       }
      ],
      "jawaban": "A",
      "penjelasan": "Jendela bisa pecah dan melukai."
     }
    },
    {
     "fase": "sesudah",
     "judulFase": "Sesudah puting beliung",
     "animasi": "Angin reda. Ada kabel putus, pecahan kaca, dan dahan patah. Bimo hendak menyentuh kabel.",
     "dialog": [
      {
       "tokoh": "Ayah",
       "teks": "Berhenti! Kabel itu mungkin masih beraliran listrik."
      }
     ],
     "soal": {
      "pertanyaan": "Kamu melihat kabel listrik putus. Apa yang dilakukan?",
      "pilihan": [
       {
        "id": "A",
        "teks": "Memindahkannya dengan tangan"
       },
       {
        "id": "B",
        "teks": "Melompatinya"
       },
       {
        "id": "C",
        "teks": "Menjauh dan memberi tahu orang dewasa"
       }
      ],
      "jawaban": "C",
      "penjelasan": "Kabel putus bisa menyetrum."
     }
    }
   ]
  }
 ]
}
```
