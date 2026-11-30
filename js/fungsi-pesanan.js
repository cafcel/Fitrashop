/* fungsi pesanan (dipakai checkout, pembayaran, pesanan, detail pesanan) */

var KUNCI_PESANAN = "fitrashop_pesanan";
var BIAYA_LAYANAN = 2000;

var TAHAP_STATUS = [
  "Pesanan diterima",
  "Pesanan dikonfirmasi",
  "Proses pengerjaan",
  "Proses finishing",
  "Siap diambil / dikirim",
  "Pesanan selesai"
];

var PENGIRIMAN = [
  { id: "ambil",  nama: "Ambil di Butik", biaya: 0,     hari: [1, 2], info: "Jl. Kolonel Sugiono No. 32, Malang" },
  { id: "hemat",  nama: "Hemat Kargo",    biaya: 7000,  hari: [3, 5], info: "Pengiriman ekonomis" },
  { id: "reguler", nama: "Reguler",       biaya: 10000, hari: [2, 3], info: "Pengiriman lebih cepat" }
];

/* pengaturan dari admin (estimasi dan ongkir) */
var KUNCI_KIRIM = "fitrashop_pengiriman";

(function () {
  var d = null;
  try { d = JSON.parse(localStorage.getItem(KUNCI_KIRIM)); } catch (e) {}
  if (!d) return;
  PENGIRIMAN.forEach(function (o) {
    if (!d[o.id]) return;
    o.biaya = d[o.id].biaya;
    o.hari = d[o.id].hari;
    if (d[o.id].info) o.info = d[o.id].info;
  });
})();

function simpanPengaturanKirim(data) {
  localStorage.setItem(KUNCI_KIRIM, JSON.stringify(data));
}

var BANK = [
  { id: "bca",     nama: "BCA",     rekening: "126 0823 3449 7140", logo: "bayar-bca.png" },
  { id: "bni",     nama: "BNI",     rekening: "0823 3449 7140",     logo: "bayar-bni.png" },
  { id: "bri",     nama: "BRI",     rekening: "0126 0100 7140 509", logo: "bayar-bri.png" },
  { id: "mandiri", nama: "Mandiri", rekening: "142 0098 3449 71",   logo: "bayar-mandiri.png" }
];

function ambilPesanan() {
  try { return JSON.parse(localStorage.getItem(KUNCI_PESANAN)) || []; }
  catch (e) { return []; }
}

function simpanPesanan(daftar) {
  localStorage.setItem(KUNCI_PESANAN, JSON.stringify(daftar));
}

function pesananSaya(email) {
  return ambilPesanan().filter(function (p) { return p.email === email; })
    .sort(function (a, b) { return b.dibuat.localeCompare(a.dibuat); });
}

function cariPesanan(kode) {
  return ambilPesanan().filter(function (p) { return p.kode === kode; })[0] || null;
}

function buatKode() {
  var t = new Date();
  var acak = Math.floor(1000 + Math.random() * 9000);
  return "FS" + String(t.getFullYear()).slice(2) + String(t.getMonth() + 1).padStart(2, "0") +
    String(t.getDate()).padStart(2, "0") + acak;
}

function cariBank(id) {
  return BANK.filter(function (b) { return b.id === id; })[0] || null;
}

function cariPengiriman(id) {
  return PENGIRIMAN.filter(function (p) { return p.id === id; })[0] || null;
}

/* tampilan tanggal */
var NAMA_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function tanggalPendek(d) {
  return d.getDate() + " " + NAMA_BULAN[d.getMonth()];
}

function tanggalLengkap(iso) {
  var d = new Date(iso);
  return d.getDate() + " " + NAMA_BULAN[d.getMonth()] + " " + d.getFullYear() + ", " +
    String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0");
}

function estimasi(opsi, dari) {
  var a = dari ? new Date(dari) : new Date(), b = dari ? new Date(dari) : new Date();
  a.setDate(a.getDate() + opsi.hari[0]);
  b.setDate(b.getDate() + opsi.hari[1]);
  return tanggalPendek(a) + " - " + tanggalPendek(b);
}

/* estimasi tiba pesanan (bisa diatur admin) */
function estimasiPesanan(p) {
  if (p.estimasiTiba && p.estimasiTiba.dari) {
    var a = tanggalPendek(new Date(p.estimasiTiba.dari));
    var b = tanggalPendek(new Date(p.estimasiTiba.sampai || p.estimasiTiba.dari));
    return a === b ? a : a + " - " + b;
  }
  return estimasi(cariPengiriman(p.pengiriman), p.dibuat);
}

/* nama tahap (tahap 5 beda untuk ambil / kirim) */
function namaTahap(pesanan, i) {
  if (i === 4) return pesanan.pengiriman === "ambil" ? "Siap diambil" : "Siap dikirim";
  return TAHAP_STATUS[i];
}

function buatPesanan(data) {
  var daftar = ambilPesanan();
  var waktu = [new Date().toISOString(), null, null, null, null, null];
  var pesanan = {
    kode: buatKode(),
    email: data.email,
    nama: data.nama,
    telepon: data.telepon,
    alamat: data.alamat,
    catatan: data.catatan,
    item: data.item,
    pengiriman: data.pengiriman,
    metode: data.metode,
    bank: data.bank,
    subtotal: data.subtotal,
    ongkir: data.ongkir,
    layanan: BIAYA_LAYANAN,
    total: data.subtotal + data.ongkir + BIAYA_LAYANAN,
    status: 0,
    waktu: waktu,
    dibayar: false,
    dibayarPada: null,
    terkonfirmasi: false,
    ditolak: false,
    alasanTolak: "",
    catatanTahap: ["", "", "", "", "", ""],
    estimasiTiba: null,
    dibuat: waktu[0]
  };
  daftar.push(pesanan);
  simpanPesanan(daftar);

  /* stok berkurang */
  data.item.forEach(function (it) {
    var p = cariProduk(it.id);
    if (p) simpanProduk(Object.assign({}, p, { stok: Math.max(0, p.stok - it.jumlah) }));
  });
  return pesanan;
}

/* dipakai admin */
function ubahStatusPesanan(kode, tahap) {
  var daftar = ambilPesanan();
  daftar.forEach(function (p) {
    if (p.kode !== kode) return;
    p.status = tahap;
    for (var i = 0; i <= tahap; i++) {
      if (!p.waktu[i]) p.waktu[i] = new Date().toISOString();
    }
  });
  simpanPesanan(daftar);
}

/* ubah satu pesanan (dipakai admin) */
function ubahPesanan(kode, fungsi) {
  var daftar = ambilPesanan();
  daftar.forEach(function (p) { if (p.kode === kode) fungsi(p); });
  simpanPesanan(daftar);
}

function konfirmasiPembayaran(kode) {
  ubahPesanan(kode, function (p) {
    p.terkonfirmasi = true;
    p.ditolak = false;
    if (p.status < 1) p.status = 1;
    for (var i = 0; i <= p.status; i++) if (!p.waktu[i]) p.waktu[i] = new Date().toISOString();
  });
}

function tolakPembayaran(kode, alasan) {
  ubahPesanan(kode, function (p) {
    p.dibayar = false;
    p.terkonfirmasi = false;
    p.ditolak = true;
    p.alasanTolak = alasan || "Pembayaran belum kami terima.";
  });
}

/* halaman khusus pelanggan */
function wajibMasuk() {
  var user = ambilPengguna();
  if (!user) {
    localStorage.setItem("fitrashop_setelah_login", location.pathname.split("/").pop() + location.search);
    location.href = "login.html";
  }
  return user;
}

function labelStatusKelas(pesanan) {
  if (pesanan.terkonfirmasi && pesanan.status === 5) return "selesai";
  return pesanan.terkonfirmasi ? "jalan" : "tunggu";
}

function labelStatusTeks(pesanan) {
  if (!pesanan.dibayar) return pesanan.ditolak ? "Pembayaran ditolak" : "Menunggu pembayaran";
  if (!pesanan.terkonfirmasi) return "Menunggu konfirmasi";
  return namaTahap(pesanan, pesanan.status);
}
