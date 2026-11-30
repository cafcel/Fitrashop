/* pengiriman */

var kodeAktif = new URLSearchParams(location.search).get("kode") || "";

/* tanggal untuk input date */
function tglInput(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

/* ---------- estimasi dan ongkos ---------- */
var isiKirim = document.getElementById("isi-kirim");

function gambarKirim() {
  isiKirim.innerHTML = PENGIRIMAN.map(function (o) {
    return '<tr data-id="' + o.id + '"><td><b>' + o.nama + '</b><small>' + aman(o.info) + '</small></td>' +
      '<td><span class="rentang"><input type="number" min="0" class="min" value="' + o.hari[0] + '" aria-label="Hari tercepat"> sampai ' +
      '<input type="number" min="0" class="maks" value="' + o.hari[1] + '" aria-label="Hari terlama"></span></td>' +
      '<td><input type="number" min="0" step="500" class="biaya lebar" value="' + o.biaya + '" aria-label="Ongkos"></td>' +
      '<td class="tampil-tgl">' + estimasi(o) + '</td></tr>';
  }).join("");
}

isiKirim.addEventListener("input", function (e) {
  var baris = e.target.closest("tr");
  var a = Number(baris.querySelector(".min").value), b = Number(baris.querySelector(".maks").value);
  baris.querySelector(".tampil-tgl").textContent = estimasi({ hari: [a, Math.max(a, b)] });
});

document.getElementById("form-kirim").addEventListener("submit", function (e) {
  e.preventDefault();
  var data = {}, lolos = true;
  isiKirim.querySelectorAll(".salah").forEach(function (i) { i.classList.remove("salah"); });

  isiKirim.querySelectorAll("tr").forEach(function (baris) {
    var min = baris.querySelector(".min"), maks = baris.querySelector(".maks"), biaya = baris.querySelector(".biaya");
    var a = Number(min.value), b = Number(maks.value), c = Number(biaya.value);
    if (min.value === "" || a < 0) { min.classList.add("salah"); lolos = false; }
    if (maks.value === "" || b < a) { maks.classList.add("salah"); lolos = false; }
    if (biaya.value === "" || c < 0) { biaya.classList.add("salah"); lolos = false; }
    data[baris.dataset.id] = { hari: [a, b], biaya: c };
  });

  var error = document.getElementById("error-kirim");
  if (!lolos) { error.textContent = "Periksa kolom merah: hari terlama tidak boleh lebih kecil dari hari tercepat."; return; }
  error.textContent = "";

  simpanPengaturanKirim(data);
  PENGIRIMAN.forEach(function (o) { o.hari = data[o.id].hari; o.biaya = data[o.id].biaya; });
  gambarKirim();
  tampilkanToast("Estimasi dan ongkos disimpan. Checkout pelanggan ikut berubah.");
});

/* ---------- ubah status pesanan ---------- */
var pilih = document.getElementById("pilih-pesanan");

function daftarPesanan() {
  return ambilPesanan().filter(function (p) { return p.terkonfirmasi || p.kode === kodeAktif; })
    .sort(function (a, b) { return b.dibuat.localeCompare(a.dibuat); });
}

function gambarPilihan() {
  var daftar = daftarPesanan();
  if (!daftar.some(function (p) { return p.kode === kodeAktif; })) kodeAktif = daftar.length ? daftar[0].kode : "";
  pilih.innerHTML = daftar.map(function (p) {
    return '<option value="' + p.kode + '"' + (p.kode === kodeAktif ? " selected" : "") + '>#' + p.kode + ' · ' + aman(p.nama) + '</option>';
  }).join("");
  pilih.hidden = daftar.length === 0;
  document.getElementById("tidak-ada").hidden = daftar.length > 0;
  document.getElementById("isi-kelola").hidden = daftar.length === 0;
  if (daftar.length) gambarPesanan();
}

function gambarPesanan() {
  var p = cariPesanan(kodeAktif);
  if (!p) return;

  document.getElementById("ringkas-pesanan").innerHTML =
    '<b>#' + p.kode + '</b> · ' + aman(p.nama) + ' · ' + aman(p.telepon) + '<br>' +
    '<span>' + p.item.map(function (i) { return aman(i.nama) + ' (' + i.jumlah + ')'; }).join(", ") + '</span><br>' +
    '<span>' + cariPengiriman(p.pengiriman).nama + ' · ' + rupiah(p.total) + ' · tiba ' + estimasiPesanan(p) + '</span>';

  var html = "";
  for (var i = 0; i < 6; i++) {
    var kelas = p.terkonfirmasi ? (i < p.status ? "selesai" : (i === p.status ? "sekarang" : "")) : "";
    html += '<li class="' + kelas + '"><span class="titik"></span><div><b>' + namaTahap(p, i) + '</b>' +
      '<small>' + (p.waktu[i] ? tanggalLengkap(p.waktu[i]) : "Belum dimulai") + '</small>' +
      (p.catatanTahap && p.catatanTahap[i] ? '<small class="cat">' + aman(p.catatanTahap[i]) + '</small>' : "") + '</div></li>';
  }
  document.getElementById("garis-a").innerHTML = html;

  var status = document.getElementById("status-baru");
  var mulai = p.terkonfirmasi ? p.status : 0;
  var opsi = "";
  for (var j = mulai; j < 6; j++) opsi += '<option value="' + j + '">' + (j + 1) + '. ' + namaTahap(p, j) + '</option>';
  status.innerHTML = opsi;
  status.value = String(Math.min(5, mulai + (p.terkonfirmasi && p.status < 5 ? 1 : 0)));

  document.getElementById("catatan").value = "";

  var dari = new Date(p.dibuat), sampai = new Date(p.dibuat), opsiKirim = cariPengiriman(p.pengiriman);
  dari.setDate(dari.getDate() + opsiKirim.hari[0]);
  sampai.setDate(sampai.getDate() + opsiKirim.hari[1]);
  document.getElementById("tiba-dari").value = p.estimasiTiba ? tglInput(new Date(p.estimasiTiba.dari)) : tglInput(dari);
  document.getElementById("tiba-sampai").value = p.estimasiTiba ? tglInput(new Date(p.estimasiTiba.sampai)) : tglInput(sampai);

  var peringatan = document.getElementById("peringatan");
  peringatan.hidden = p.terkonfirmasi;
  peringatan.textContent = "Pembayaran belum dikonfirmasi. Konfirmasi dulu di menu Pesanan Masuk.";
  document.getElementById("simpan-status").disabled = !p.terkonfirmasi;
  document.getElementById("error-status").textContent = "";
}

pilih.addEventListener("change", function () {
  kodeAktif = pilih.value;
  gambarPesanan();
});

document.getElementById("form-status").addEventListener("submit", function (e) {
  e.preventDefault();
  var p = cariPesanan(kodeAktif);
  if (!p || !p.terkonfirmasi) return;

  var tahap = Number(document.getElementById("status-baru").value);
  var catatan = document.getElementById("catatan").value.trim();
  var dari = document.getElementById("tiba-dari").value;
  var sampai = document.getElementById("tiba-sampai").value;
  var error = document.getElementById("error-status");

  if ((dari && !sampai) || (!dari && sampai)) { error.textContent = "Isi kedua tanggal estimasi tiba."; return; }
  if (dari && sampai < dari) { error.textContent = "Tanggal sampai tidak boleh sebelum tanggal dari."; return; }
  error.textContent = "";

  ubahPesanan(kodeAktif, function (x) {
    if (tahap > x.status) {
      x.status = tahap;
      for (var i = 0; i <= tahap; i++) if (!x.waktu[i]) x.waktu[i] = new Date().toISOString();
    }
    if (!x.catatanTahap) x.catatanTahap = ["", "", "", "", "", ""];
    if (catatan) x.catatanTahap[tahap] = catatan;
    if (dari) x.estimasiTiba = { dari: new Date(dari + "T12:00:00").toISOString(), sampai: new Date(sampai + "T12:00:00").toISOString() };
  });

  tampilkanToast("Status disimpan. Pelanggan melihat perubahan ini.");
  gambarPilihan();
});

window.addEventListener("storage", function (e) { if (e.key === KUNCI_PESANAN) gambarPilihan(); });

gambarKirim();
gambarPilihan();
