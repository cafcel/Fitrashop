/* pesanan masuk */

var saring = "perlu";
var kataCari = new URLSearchParams(location.search).get("cari") || "";
var kodeTolak = "";

var TAB = [
  { id: "perlu", nama: "Perlu Konfirmasi" },
  { id: "belum", nama: "Belum Bayar" },
  { id: "proses", nama: "Diproses" },
  { id: "selesai", nama: "Selesai" },
  { id: "semua", nama: "Semua" }
];

function golongan(p) {
  if (p.terkonfirmasi && p.status === 5) return "selesai";
  if (p.terkonfirmasi) return "proses";
  if (p.dibayar) return "perlu";
  return "belum";
}

function cocokCari(p) {
  if (kataCari === "") return true;
  var teks = (p.kode + " " + p.nama + " " + p.item.map(function (i) { return i.nama; }).join(" ")).toLowerCase();
  return teks.indexOf(kataCari.toLowerCase()) !== -1;
}

function saatCari(kata) {
  kataCari = kata;
  tampilkan();
}

function tampilkan() {
  var semua = ambilPesanan().sort(function (a, b) { return b.dibuat.localeCompare(a.dibuat); });

  document.getElementById("tab-pesanan").innerHTML = TAB.map(function (t) {
    var n = t.id === "semua" ? semua.length : semua.filter(function (p) { return golongan(p) === t.id; }).length;
    return '<button type="button" data-tab="' + t.id + '" class="' + (t.id === saring ? "aktif" : "") + '">' + t.nama + '<b>' + n + '</b></button>';
  }).join("");

  var hasil = semua.filter(function (p) {
    return (saring === "semua" || golongan(p) === saring) && cocokCari(p);
  });

  document.getElementById("pesanan-kosong").hidden = hasil.length > 0;
  document.getElementById("grid-pesanan").innerHTML = hasil.map(kartu).join("");
}

function kartu(p) {
  var g = golongan(p);
  var lencana = {
    perlu: '<span class="lencana merah">Perlu Konfirmasi</span>',
    belum: '<span class="lencana kuning">' + (p.ditolak ? "Pembayaran Ditolak" : "Belum Bayar") + '</span>',
    proses: '<span class="lencana krem">' + namaTahap(p, p.status) + '</span>',
    selesai: '<span class="lencana hijau">Selesai</span>'
  }[g];

  var produk = p.item.map(function (it) {
    return '<div class="kp-baris"><img src="' + fotoProduk(it.gambar) + '" alt="">' +
      '<div><b>' + aman(it.nama) + '</b><small>Ukuran ' + it.ukuran + ' · ' + it.warna + ' · ' + it.jumlah + ' pcs</small></div>' +
      '<span>' + rupiah(it.harga * it.jumlah) + '</span></div>';
  }).join("");

  var info = "";
  if (g === "perlu") info = '<b>' + namaMetode(p) + '</b> · ' + rupiah(p.total) + ' · pelanggan menekan "Sudah Bayar" ' + waktuLalu(p.dibayarPada);
  if (g === "belum") info = 'Menunggu pelanggan membayar ' + rupiah(p.total) + ' (' + namaMetode(p) + ')' + (p.ditolak ? '<br><span class="kp-tolak">Ditolak: ' + aman(p.alasanTolak) + '</span>' : "");
  if (g === "proses" || g === "selesai") info = 'Pembayaran ' + rupiah(p.total) + ' sudah dikonfirmasi · estimasi tiba ' + estimasiPesanan(p);

  var aksi = "";
  if (g === "perlu") {
    aksi = '<button type="button" class="tombol tombol-aksen tombol-s" data-aksi="ok" data-kode="' + p.kode + '">Konfirmasi ✓</button>' +
      '<button type="button" class="tombol tombol-garis tombol-s" data-aksi="tolak" data-kode="' + p.kode + '">Tolak</button>';
  }
  if (g === "proses") aksi = '<a href="admin-pengiriman.html?kode=' + p.kode + '" class="tombol tombol-hitam tombol-s">Kelola Status</a>';
  if (g !== "proses") aksi += '<a href="admin-pengiriman.html?kode=' + p.kode + '" class="tautan-kelola">Lihat detail</a>';

  return '<article class="kartu-pesan ' + (g === "perlu" ? "perlu" : "") + '">' +
    '<div class="kp-kepala"><div><small>#' + p.kode + '</small><b>' + aman(p.nama) + '</b></div>' + lencana + '</div>' +
    '<div class="kp-produk">' + produk + '</div>' +
    '<p class="kp-bayar">' + info + '</p>' +
    '<div class="kp-aksi">' + aksi + '</div></article>';
}

document.getElementById("tab-pesanan").addEventListener("click", function (e) {
  var t = e.target.closest("button");
  if (!t) return;
  saring = t.dataset.tab;
  tampilkan();
});

document.getElementById("grid-pesanan").addEventListener("click", function (e) {
  var t = e.target.closest("button[data-aksi]");
  if (!t) return;
  if (t.dataset.aksi === "ok") {
    konfirmasiPembayaran(t.dataset.kode);
    tampilkanToast("Pembayaran dikonfirmasi. Pelanggan melihat status baru.");
    gambarKerangka();
    tampilkan();
  } else {
    kodeTolak = t.dataset.kode;
    document.getElementById("tolak-info").textContent = "Pesanan #" + kodeTolak;
    document.getElementById("alasan").value = "";
    document.getElementById("error-alasan").textContent = "";
    bukaModal("modal-tolak");
  }
});

document.getElementById("kirim-tolak").addEventListener("click", function () {
  var alasan = document.getElementById("alasan").value.trim();
  if (alasan.length < 5) {
    document.getElementById("error-alasan").textContent = "Tulis alasan minimal 5 huruf.";
    return;
  }
  tolakPembayaran(kodeTolak, alasan);
  tutupModal("modal-tolak");
  tampilkanToast("Pembayaran ditolak.");
  gambarKerangka();
  tampilkan();
});

window.addEventListener("storage", function (e) { if (e.key === KUNCI_PESANAN) tampilkan(); });

if (kataCari) {
  saring = "semua";
  document.getElementById("cari-global").value = kataCari;
}
tampilkan();
