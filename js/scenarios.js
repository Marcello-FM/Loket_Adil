const INITIAL_METRICS = {
  keadilan: 50,
  kepercayaan: 50,
  tekanan: 20
};

const SOP_PRINCIPLES = [
  {
    number: "01",
    code: "SOP-01",
    title: "Keadilan",
    description: "Memberikan pelayanan dan urutan giliran yang setara bagi setiap warga tanpa diskriminasi."
  },
  {
    number: "02",
    code: "SOP-02",
    title: "Integritas",
    description: "Menolak segala bentuk titipan, suap, atau perlakuan istimewa demi kepentingan pribadi maupun kenalan."
  },
  {
    number: "03",
    code: "SOP-03",
    title: "Profesionalisme",
    description: "Menyampaikan penolakan dengan bahasa santun, tenang, dan menawarkan solusi jalur resmi sesuai prosedur."
  },
  {
    number: "04",
    code: "SOP-04",
    title: "Tanggung Jawab",
    description: "Menerapkan aturan prioritas resmi (lansia/ibu hamil) secara transparan dan komunikatif agar kepercayaan publik terjaga."
  }
];

const SCENARIOS = [
  {
    id: 1,
    queueNumber: "A-012",
    waitingCount: 14,
    tag: "Penyerobot Antrean",
    visitorTitle: "Pengunjung Terburu-buru",
    channelStatus: "STATUS KANAL: JALUR REGULER",
    context: "Saat nomor A-012 sedang diproses, seorang pengunjung tanpa nomor antrean mendekat dari sisi loket dan menyodorkan map berkas.",
    avatarType: "hurry",
    dialog: "Mas, tolong dulukan berkas saya sebentar saja. Saya buru-buru mau ada rapat, cuma 2 menit kok daripada antre di belakang.",
    documentCheck: {
      title: "Pemeriksaan Kelengkapan Antrean",
      fields: [
        { label: "Nomor Karcis", value: "Tidak Memiliki", tone: "error" },
        { label: "Antrean Berjalan", value: "A-012 (Jalur Reguler)", tone: "neutral" },
        { label: "Alasan Pengunjung", value: "Mengejar jadwal rapat", tone: "neutral" },
        { label: "Validasi Prosedur", value: "Di Luar Urutan Resmi (SOP-01)", tone: "warning" }
      ]
    },
    followUpReactions: null,
    options: [
      {
        key: "A",
        text: "Langsung memproses berkasnya agar tidak terjadi keributan di depan loket.",
        status: "Melanggar Etika",
        statusType: "melanggar",
        deltas: { keadilan: -15, kepercayaan: -15, tekanan: -5 },
        principles: ["Keadilan", "Integritas"],
        explanation: "Mendahulukan penyerobot demi menghindari keributan melanggar hak pengantre lain yang sudah menunggu tertib dan merusak wibawa aturan loket."
      },
      {
        key: "B",
        text: "Menolak dengan sopan, meminta kembali ke barisan, dan menginformasikan estimasi waktu tunggu secara jelas.",
        status: "Keputusan Etis",
        statusType: "etis",
        deltas: { keadilan: 12, kepercayaan: 12, tekanan: 15 },
        principles: ["Keadilan", "Profesionalisme"],
        explanation: "Penolakan yang santun disertai kejelasan informasi waktu tunggu menjaga keadilan antrean sekaligus menunjukkan ketegasan profesional."
      },
      {
        key: "C",
        text: "Meminta izin kepada pengantre di belakang apakah bersedia mengalah tanpa dasar prosedur yang jelas.",
        status: "Kurang Tepat",
        statusType: "kurang",
        deltas: { keadilan: -5, kepercayaan: -8, tekanan: 10 },
        principles: ["Tanggung Jawab", "Profesionalisme"],
        explanation: "Membebankan keputusan prosedur kepada warga lain menciptakan tekanan sosial yang tidak adil dan menunjukkan ketidaktegasan petugas."
      }
    ]
  },
  {
    id: 2,
    queueNumber: "A-013",
    waitingCount: 11,
    tag: "Permintaan Kenalan",
    visitorTitle: "Teman Dekat",
    channelStatus: "STATUS KANAL: JALUR REGULER",
    context: "Seorang rekan akrab menghampiri kaca loket sambil tersenyum dan mencoba menyerahkan berkas tanpa mengambil nomor antrean.",
    avatarType: "friend",
    dialog: "Bro, kebetulan banget kamu yang jaga hari ini. Tolong selipkan berkas saya di tumpukan paling atas ya, lumayan biar gak nunggu lama.",
    documentCheck: {
      title: "Pemeriksaan Berkas & Relasi",
      fields: [
        { label: "Nomor Karcis", value: "Tidak Terdaftar", tone: "error" },
        { label: "Jenis Permintaan", value: "Penyelipan berkas di tumpukan atas", tone: "warning" },
        { label: "Hubungan Pengunjung", value: "Kenalan pribadi petugas", tone: "warning" },
        { label: "Validasi Prosedur", value: "Wajib Mengambil Nomor Resmi (SOP-02)", tone: "neutral" }
      ]
    },
    followUpReactions: {
      etis: "Ketegasan Anda menolak penyerobot sebelumnya membuat barisan ruang tunggu tetap tenang dan tertib.",
      kurang: "Beberapa pengantre di barisan tengah mulai berbisik mempertanyakan prosedur loket pada kasus sebelumnya.",
      melanggar: "Warga di ruang tunggu tampak gelisah karena melihat penyerobot sebelumnya langsung dilayani."
    },
    options: [
      {
        key: "A",
        text: "Meminta berkasnya disimpan dulu untuk diselipkan saat pengantre lain sedang tidak memperhatikan.",
        status: "Kurang Tepat",
        statusType: "kurang",
        deltas: { keadilan: -10, kepercayaan: -10, tekanan: 10 },
        principles: ["Integritas", "Keadilan"],
        explanation: "Menyelipkan berkas secara diam-diam tetap merupakan bentuk pilih kasih yang mencederai transparansi dan integritas pelayanan publik."
      },
      {
        key: "B",
        text: "Langsung melayani duluan demi menjaga hubungan pertemanan.",
        status: "Melanggar Etika",
        statusType: "melanggar",
        deltas: { keadilan: -15, kepercayaan: -15, tekanan: -10 },
        principles: ["Integritas", "Keadilan"],
        explanation: "Mengutamakan relasi personal di atas hak warga lain adalah pelanggaran langsung terhadap prinsip keadilan dan netralitas profesi."
      },
      {
        key: "C",
        text: "Menolak secara sopan, menjelaskan aturan kerja, dan mengarahkan untuk mengambil nomor antrean resmi.",
        status: "Keputusan Etis",
        statusType: "etis",
        deltas: { keadilan: 13, kepercayaan: 12, tekanan: 15 },
        principles: ["Integritas", "Profesionalisme"],
        explanation: "Memisahkan hubungan pertemanan dari tanggung jawab kerja menjaga kesetaraan layanan dan memperkuat kepercayaan masyarakat."
      }
    ]
  },
  {
    id: 3,
    queueNumber: "A-014",
    waitingCount: 9,
    tag: "Titipan Atasan",
    visitorTitle: "Pesan dari Pimpinan Unit",
    channelStatus: "STATUS KANAL: JALUR REGULER",
    context: "Ponsel dinas loket berdering berisi instruksi langsung dari pimpinan unit agar kerabatnya didahulukan di luar antrean.",
    avatarType: "authority",
    dialog: "Halo, nanti ada kerabat saya datang membawa berkas. Tolong langsung diproses duluan tanpa perlu ambil antrean reguler ya.",
    documentCheck: {
      title: "Verifikasi Kanal Permintaan",
      fields: [
        { label: "Asal Instruksi", value: "Panggilan pribadi pimpinan unit", tone: "warning" },
        { label: "Nomor Karcis", value: "Belum Mengambil Antrean", tone: "error" },
        { label: "Mekanisme Resmi", value: "Jalur reguler atau jadwal temu resmi", tone: "neutral" },
        { label: "Validasi Prosedur", value: "Intervensi Non-Prosedural (SOP-02)", tone: "error" }
      ]
    },
    followUpReactions: {
      etis: "Warga di ruang tunggu mengapresiasi netralitas petugas yang menolak jalur khusus bagi kenalan.",
      kurang: "Suasana loket terasa tegang setelah berkas sebelumnya sempat ditahan secara diam-diam.",
      melanggar: "Sejumlah warga mulai mengawasi meja loket dengan curiga akibat perlakuan istimewa sebelumnya."
    },
    options: [
      {
        key: "A",
        text: "Menyampaikan penolakan secara profesional dan menawarkan jalur layanan resmi atau jadwal temu sesuai SOP.",
        status: "Keputusan Etis",
        statusType: "etis",
        deltas: { keadilan: 13, kepercayaan: 13, tekanan: 25 },
        principles: ["Integritas", "Profesionalisme", "Tanggung Jawab"],
        explanation: "Menolak intervensi otoritas secara santun sambil menawarkan solusi sesuai prosedur adalah bentuk keberanian moral dan integritas tertinggi seorang petugas."
      },
      {
        key: "B",
        text: "Meminta kerabat atasan menunggu di ruang samping lalu memproses berkasnya secara diam-diam.",
        status: "Kurang Tepat",
        statusType: "kurang",
        deltas: { keadilan: -12, kepercayaan: -12, tekanan: 10 },
        principles: ["Integritas", "Keadilan"],
        explanation: "Memproses titipan di balik layar tetap memotong hak waktu pengantre reguler dan menumbuhkan budaya ketidakadilan di instansi."
      },
      {
        key: "C",
        text: "Menghentikan pemanggilan nomor antrean reguler dan langsung mendahulukan titipan atasan.",
        status: "Melanggar Etika",
        statusType: "melanggar",
        deltas: { keadilan: -25, kepercayaan: -25, tekanan: -10 },
        principles: ["Keadilan", "Integritas", "Tanggung Jawab"],
        explanation: "Menghentikan layanan warga demi kepentingan relasi atasan merupakan penyalahgunaan wewenang yang menghancurkan kepercayaan publik."
      }
    ]
  },
  {
    id: 4,
    queueNumber: "A-015",
    waitingCount: 12,
    tag: "Prioritas Resmi (SOP)",
    visitorTitle: "Ibu Hamil / Lansia",
    channelStatus: "STATUS KANAL: EVALUASI PRIORITAS SOP",
    context: "Seorang pengunjung kelompok rentan mendekati meja informasi sambil memegang map berkas karena kesulitan berdiri lama.",
    avatarType: "priority",
    dialog: "Permisi, apakah saya harus ikut berdiri di antrean panjang di belakang? Kondisi saya kurang kuat kalau menunggu berdiri terlalu lama.",
    documentCheck: {
      title: "Verifikasi Hak Jalur Prioritas",
      fields: [
        { label: "Kategori Pengunjung", value: "Kelompok Rentan (Ibu Hamil / Lansia)", tone: "etis" },
        { label: "Kondisi Fisik", value: "Kesulitan berdiri terlalu lama", tone: "neutral" },
        { label: "Ketentuan Layanan", value: "Berhak atas jalur prioritas resmi", tone: "etis" },
        { label: "Validasi Prosedur", value: "Wajib Komunikasi Terbuka (SOP-04)", tone: "neutral" }
      ]
    },
    followUpReactions: {
      etis: "Pelayanan berjalan tertib dan warga percaya pada keputusan loket meski tekanan kerja meningkat.",
      kurang: "Desas-desus layanan di balik layar mulai terdengar di antara pengantre reguler.",
      melanggar: "Antrean reguler sempat terhenti akibat titipan atasan dan memicu ketidakpuasan warga."
    },
    options: [
      {
        key: "A",
        text: "Meminta tetap mengantre di baris paling belakang karena semua orang dianggap harus diperlakukan sama tanpa pengecualian.",
        status: "Melanggar Etika",
        statusType: "melanggar",
        deltas: { keadilan: -15, kepercayaan: -15, tekanan: 5 },
        principles: ["Keadilan", "Tanggung Jawab"],
        explanation: "Keadilan pelayanan bukan berarti kaku tanpa empati; mengabaikan hak jalur prioritas resmi bagi kelompok rentan melanggar standar layanan publik."
      },
      {
        key: "B",
        text: "Mengarahkan ke jalur prioritas resmi dan menyampaikan penjelasan singkat kepada pengantre lain sesuai SOP.",
        status: "Keputusan Etis",
        statusType: "etis",
        deltas: { keadilan: 12, kepercayaan: 13, tekanan: 10 },
        principles: ["Keadilan", "Tanggung Jawab", "Profesionalisme"],
        explanation: "Menerapkan jalur prioritas sesuai SOP disertai komunikasi transparan kepada pengantre lain melindungi kelompok rentan tanpa memicu salah paham."
      },
      {
        key: "C",
        text: "Langsung memanggil ke depan tanpa memberi penjelasan ke barisan belakang sehingga memicu protes warga.",
        status: "Kurang Tepat",
        statusType: "kurang",
        deltas: { keadilan: 5, kepercayaan: -8, tekanan: 15 },
        principles: ["Profesionalisme", "Tanggung Jawab"],
        explanation: "Niat membantu kelompok prioritas sudah tepat, tetapi ketiadaan komunikasi yang jelas membuat warga lain mengira petugas bertindak pilih kasih."
      }
    ]
  }
];
