export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  readingTime: string;
  content: BlogContent[];
}

export type BlogContent =
  | { type: "paragraph"; text: string }
  | { type: "heading2"; text: string }
  | { type: "heading3"; text: string }
  | { type: "quote"; text: string; author?: string }
  | { type: "code"; lang: string; text: string }
  | { type: "list"; items: string[] }
  | { type: "divider" };

export const blogPosts: BlogPost[] = [
  {
    slug: "kenapa-model-ai-uncen-dari-cina-dan-sering-halu",
    title: 'Kenapa Model AI "Uncen" Itu Hampir Semuanya dari Cina — dan Kenapa Jawabannya Sering Halu',
    date: "19 Desember 2026",
    readingTime: "7 menit",
    excerpt:
      "Dua keluhan yang selalu muncul bareng, dan hampir selalu dibahas terpisah. Padahal keduanya keluar dari pipa produksi yang sama. Ini penjelasan jujurnya.",
    content: [
      {
        type: "paragraph",
        text: "Dua keluhan yang selalu muncul bareng, dan hampir selalu dibahas terpisah. Padahal keduanya satu akar. Ini penjelasan jujurnya.",
      },
      {
        type: "paragraph",
        text: "Saya mulai dari pengakuan: awalnya saya kira ini kebetulan. Buka Hugging Face, filter \"uncensored\", urutkan berdasarkan download — dan yang muncul deretan Qwen-7B-abliterated, Qwen2.5-14B-Uncensored, DeepSeek-R1-Distill-uncensored, GLM-4-Uncensored, dan seterusnya. Nama keluarganya nyaris seragam. Lalu saya coba beberapa, tanya hal-hal yang sebenarnya saya tahu jawabannya, dan… ya. Modelnya berhenti menolak, tapi mulai ngarang.",
      },
      {
        type: "paragraph",
        text: "Awalnya saya pikir dua hal ini tidak nyambung. Satu soal asal-usul model, satu soal kualitas jawaban. Ternyata bukan. Keduanya keluar dari pipa produksi yang sama.",
      },
      {
        type: "paragraph",
        text: "Sebelum lanjut, satu hal yang perlu dijelaskan dulu karena banyak orang salah paham: lab-lab Cina itu sendiri tidak merilis model \"uncen\". Alibaba, DeepSeek, Zhipu, Moonshot — semuanya merilis model yang masih dipagari alignment, masih menolak nanya soal NSFW, masih bilang \"sebagai AI...\". Yang bikin versi uncen adalah komunitas, di luar sana, di server mereka sendiri. Dan mereka bisa melakukannya justru karena bobot modelnya dilepas bebas. Ini penting, karena dua fakta itu — model Cina mendominasi pasar open-weight, dan versi uncen-nya banyak yang halu — bukan dua cerita terpisah. Yang kedua adalah konsekuensi langsung dari yang pertama.",
      },
      {
        type: "heading2",
        text: "Kenapa Hampir Semuanya dari Cina 🏭",
      },
      {
        type: "paragraph",
        text: "Jawaban pendeknya: karena merekalah yang benar-benar membagikan bobot modelnya. Sisanya memilih jadi API.",
      },
      {
        type: "paragraph",
        text: "Saya tidak sedang memuji atau meromantisasi. Ini keputusan strategis yang dingin. Bagi lab Cina, melepas bobot model itu cara paling cepat untuk mendapat traksi: developer memakainya, komunitas mem-finetune-nya, nama keluarga modelnya jadi standar de facto, dan perusahaan besar berikutnya membeli layanan cloud-nya. Ada istilah \"two loops\" yang dipakai untuk menjelaskan pola ini — bobot terbuka jadi pintu masuk, lalu uangnya masuk lewat jalur lain: cloud, chip, enterprise, pemerintah. Sejak DeepSeek-R1 awal 2025, pangsa model Cina di laluan token naik dari sekitar 2% ke lebih dari 60%. Itu bukan gerakan sukarela dari orang baik hati; itu distribusi.",
      },
      {
        type: "paragraph",
        text: "Sementara itu OpenAI, Anthropic, dan Google memilih tertutup karena bobot adalah parit bisnis mereka. Satu-satunya pengecualian besar dari Barat adalah Meta dengan Llama — dan bahkan itu berlisensi komunitas, bukan Apache. Sisa-sisa lainnya (Mistral, Gemma) ada, tapi jumlahnya tidak sebanding dan sering datang dengan syarat pemakaian.",
      },
      {
        type: "paragraph",
        text: "Jadi kenapa yang uncen selalu Qwen? Karena Qwen dirilis Apache 2.0. Lisensi permisif berarti siapa pun boleh mengunduh, memotong, mem-finetune, dan mengunggah ulang tanpa izin. Model tertutup tidak bisa di-uncensor — paling banter di-prompt. Dan model berlisensi ketat bikin orang malas. Uncensoring itu pekerjaan orang iseng yang tidak mau urusan hukum, jadi naturally mengalir ke tempat yang hukumannya paling ringan.",
      },
      {
        type: "paragraph",
        text: "Kombinasi lain yang bikin ekosistem ini subur: korpus data Mandarin dan Inggris yang masif, tenaga anotasi murah, pipeline data sintetis yang agresif, dan perang harga domestik yang brutal sampai inference jadi sangat murah. Tambahkan fakta bahwa penyensoran di model-model ini ditempel di lapisan alignment, bukan ditanam di arsitektur — jadi bisa dicabut. Semua bahan untuk gelombang model uncen sudah tersedia sebelum ada satu orang pun yang memutuskan mau bikin.",
      },
      {
        type: "heading2",
        text: "Kenapa Jawabannya Halu 😵",
      },
      {
        type: "paragraph",
        text: "Di sinilah bagian yang jarang dibahas. Dan saya mau mulai dari yang paling sering diabaikan, karena menurut saya ini akar semua sisanya.",
      },
      {
        type: "paragraph",
        text: "Uncensoring menghapus jaring pengaman ketidaktahuan.",
      },
      {
        type: "paragraph",
        text: "Model yang ter-align itu punya kebiasaan menolak. Dan penolakan, betapa pun menyebalkannya, adalah sinyal: \"di luar wilayah yang saya kuasai.\" Begitu penolakan dicabut, model tidak lagi punya alasan untuk diam. Dia menjawab semuanya. Termasuk yang dia tidak tahu. Hasilnya bukan model yang lebih pintar — hasilnya model yang lebih percaya diri. Dan model yang percaya diri tanpa dasar itulah definisi halu.",
      },
      {
        type: "paragraph",
        text: "Teknik yang dipakai untuk mencabut penolakan itu namanya abliteration: cari arah vektor \"refusal\" di ruang aktivasi, lalu ortogonalisasi bobot terhadap arah itu. Prosesnya relatif murah dan bisa dijalankan siapa saja di GPU rumahan. Masalahnya, vektor penolakan itu tidak berdiri sendiri — dia nyampur dengan kemampuan model. Di komunitas r/LocalLLaMA ada utas yang judulnya sudah cukup jelas: \"Abliteration fails to uncensor models, while it still makes them stupid.\" Ada juga pengukuran bahwa model hasil abliterasi jadi terukur lebih optimistis daripada model dasarnya. Optimistis dalam arti: lebih yakin, lebih ramah, dan lebih sering salah tanpa mengakui salah.",
      },
      {
        type: "paragraph",
        text: "Lalu lapisan teknis yang memperparah:",
      },
      {
        type: "paragraph",
        text: "Ukuran. Yang di-uncensor hampir selalu versi kecil — 4B, 7B, 8B, 12B, paling banter 14B atau 30B MoE. Alasannya sepele: yang menjalankan model uncen biasanya orang yang mau jalan di laptop atau satu GPU konsumen. Padahal kapasitas menyimpan fakta itu fungsi dari jumlah parameter. Model 7B yang di-uncensor bukan model cerdas yang dibebaskan — dia model kecil yang kehilangan remnya.",
      },
      {
        type: "paragraph",
        text: "Distilasi. Banyak model kecil Cina adalah hasil distilasi dari model besar. Distilasi menyalin gaya, struktur jawaban, dan nada percaya diri dari guru besarnya — tapi tidak menyalin isi pengetahuannya. Jadi kamu dapat model yang menulis seperti model 600B dengan pengetahuan model 7B. Secara statistik dia akan menulis kalimat yang bentuknya benar dan isinya karangan.",
      },
      {
        type: "paragraph",
        text: "Bahasa Indonesia itu sumber daya rendah. Di tokenizer yang dioptimalkan untuk Mandarin dan Inggris, bahasa Indonesia terpecah jadi lebih banyak token, konteks cepat habis, dan grounding faktual melemah. Coba tanya model 8B soal pasal UU tertentu atau pejabat daerah, dalam bahasa Indonesia. Dia akan menjawab dengan format yang sangat meyakinkan dan nomor pasal yang tidak ada.",
      },
      {
        type: "paragraph",
        text: "Kuantisasi. Supaya muat di VRAM, orang menjalankan Q4. Kuantisasi 4-bit memotong presisi bobot, dan yang paling dulu rusak biasanya justru kemampuan penalaran halus serta konsistensi fakta. Jadi model yang sudah kecil, sudah di-abliterasi, dijalankan di presisi rendah, lalu diharapkan akurat.",
      },
      {
        type: "paragraph",
        text: "Overfitting benchmark. Sebagian lab mengoptimasi model untuk menang di arena evaluasi berbasis preferensi manusia. Preferensi manusia menyukai jawaban panjang, rapi, dan berwibawa. Halu yang diformat rapi dengan bullet point justru menang melawan jawaban benar yang singkat dan ragu-ragu. Jadi ada insentif langsung untuk menghasilkan halu yang enak dibaca.",
      },
      {
        type: "quote",
        text: "Kalau model boleh menolak, dia kasih tahu kamu kapan dia tidak tahu. Kalau penolakannya dicabut, dia cuma bisa bilang 'tentu' — dan setelah itu semua yang keluar adalah tebakan yang didandani.",
      },
      {
        type: "heading2",
        text: "Yang Sering Diabaikan: Ini Masalah Pipa, Bukan Bangsa 🇨🇳",
      },
      {
        type: "paragraph",
        text: "Mudah sekali menyimpulkan \"model Cina ya halu\". Tapi Qwen3 ukuran besar dan DeepSeek utuh itu justru sangat kuat, sering menyamai model tertutup di uji penalaran, dan tidak lebih halu dari model Barat sekelasnya. Halu-nya bukan sifat nasional. Dia muncul di ekor panjang: finetune 7B tanpa kartu evaluasi, merge sembarangan dari tiga model berbeda, LoRA decensor rank rendah yang cuma mengubah nada tanpa menambah satu fakta pun.",
      },
      {
        type: "paragraph",
        text: "Yang bikin masalah ini khas adalah kombinasinya: bobot terbuka plus lisensi permisif menghasilkan ribuan turunan tanpa kurasi. Barat tidak punya masalah ini dalam skala yang sama bukan karena modelnya lebih jujur, tapi karena model terbaiknya tidak bisa disentuh, jadi tidak ada yang bikin turunan.",
      },
      {
        type: "paragraph",
        text: "Jadi kalau ada yang bilang \"model uncen Cina itu halu\", pernyataan yang lebih tepat adalah: model uncen itu halu karena kebanyakan yang tersedia adalah versi kecil dari model yang lebih besar, yang sudah dipotong kemampuannya, dijalankan di presisi rendah, dan dilatih untuk tidak pernah mengaku tidak tahu.",
      },
      {
        type: "heading2",
        text: "Kalau Tetap Mau Pakai, Lakukan Ini",
      },
      {
        type: "paragraph",
        text: "Saya tidak menyarankan berhenti pakai. Saya menyarankan berhenti menganggapnya orakel.",
      },
      {
        type: "list",
        items: [
          "Naikkan ukuran sebelum menurunkan sensor. Qwen 32B yang masih ter-align biasanya lebih akurat daripada Qwen 7B yang sudah dibebaskan.",
          "Pakai Q5 atau Q8 kalau VRAM masih cukup. Selisih kualitas dari Q4 itu nyata.",
          "Selalu tempel instruksi eksplisit: \"kalau tidak yakin, bilang tidak yakin, jangan mengarang.\" Kedengarannya sepele, efeknya besar, karena kamu memasang kembali jaring pengaman yang dicabut abliterasi.",
          "Turunkan temperature untuk pertanyaan faktual. Kreativitas itu musuh akurasi.",
          "Beri konteks. Tempel dokumennya, jangan mengandalkan memori parametrik.",
          "Untuk hal yang ada konsekuensinya — nomor pasal, dosis, tanggal, angka — minta sumbernya, lalu verifikasi sendiri. Jangan pernah percaya sitasi dari model 8B tanpa dibuka.",
        ],
      },
      {
        type: "heading2",
        text: "Penutup: Fasilitas dan Akurasi Itu Dua Hal Berbeda",
      },
      {
        type: "paragraph",
        text: "Yang paling banyak saya pelajari dari semua ini adalah bahwa \"tidak dipagari\" dan \"bisa dipercaya\" adalah dua properti yang tidak berhubungan. Sensor mencabut pembatas; dia tidak menambah pengetahuan. Dan komunitas, karena antusias, sering menjual yang pertama seolah-olah yang kedua.",
      },
      {
        type: "paragraph",
        text: "Dominasi model Cina di ruang ini bukan konspirasi, dan bukan juga kemurahan hati. Itu konsekuensi dari satu keputusan strategis: melepas bobot. Efek sampingnya — ribuan turunan uncen dengan kualitas yang tidak pernah diaudit siapa pun — adalah harga yang dibayar di sisi pengguna, bukan di sisi lab.",
      },
      {
        type: "quote",
        text: "Model yang tidak pernah menolak bukan model yang tahu segalanya. Dia cuma model yang kehilangan cara bilang 'saya tidak tahu' — dan itu justru yang paling sering kita butuhkan.",
      },
      {
        type: "paragraph",
        text: "Kalau kamu memakai model uncen untuk hal yang tidak ada taruhannya, tidak masalah. Tapi begitu taruhannya nyata, ukuran dan verifikasi masih lebih menentukan daripada label \"uncensored\" di nama file.",
      },
    ],
  },
];
