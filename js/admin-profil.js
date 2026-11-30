/* profil admin */

function tampilkan() {
  var p = ambilProfilAdmin();
  document.getElementById("p-avatar").textContent = p.nama.charAt(0).toUpperCase();
  document.getElementById("p-nama").textContent = p.nama;
  document.getElementById("p-jabatan").textContent = p.jabatan;
  document.getElementById("p-shift").textContent = "Shift aktif: " + p.shift;

  var baris = [["Email", p.email], ["Telepon", p.telepon], ["Jabatan", p.jabatan], ["Lokasi", p.lokasi]];
  document.getElementById("info-profil").innerHTML = baris.map(function (b) {
    return '<div><dt>' + b[0] + '</dt><dd>' + aman(b[1]) + '</dd></div>';
  }).join("");

  var hariIni = new Date().toDateString();
  var semua = ambilPesanan();
  var dikonfirmasi = semua.filter(function (x) { return x.terkonfirmasi && new Date(x.waktu[1] || x.dibuat).toDateString() === hariIni; }).length;
  var ringkas = [
    ["Pesanan menunggu konfirmasi", perluKonfirmasi().length],
    ["Pesanan dikonfirmasi hari ini", dikonfirmasi],
    ["Total pakaian di katalog", PRODUK.length],
    ["Pakaian stok menipis / habis", PRODUK.filter(function (x) { return x.stok <= 5; }).length]
  ];
  document.getElementById("ringkas-hari").innerHTML = ringkas.map(function (b) {
    return '<div><dt>' + b[0] + '</dt><dd>' + b[1] + '</dd></div>';
  }).join("");
}

var form = document.getElementById("form-profil");
var KOLOM = ["nama", "jabatan", "email", "telepon", "lokasi", "shift"];

document.getElementById("edit-profil").addEventListener("click", function () {
  var p = ambilProfilAdmin();
  KOLOM.forEach(function (k) { document.getElementById("e-" + k).value = p[k]; });
  form.querySelectorAll(".salah").forEach(function (i) { i.classList.remove("salah"); });
  form.querySelectorAll(".pesan-error").forEach(function (e) { e.textContent = ""; });
  bukaModal("modal-profil");
});

document.getElementById("keluar-profil").addEventListener("click", keluarAdmin);

function salah(id, pesan) {
  var el = document.getElementById(id);
  el.classList.add("salah");
  el.parentElement.querySelector(".pesan-error").textContent = pesan;
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  form.querySelectorAll(".salah").forEach(function (i) { i.classList.remove("salah"); });
  form.querySelectorAll(".pesan-error").forEach(function (x) { x.textContent = ""; });

  var data = {}, lolos = true;
  KOLOM.forEach(function (k) { data[k] = document.getElementById("e-" + k).value.trim(); });

  if (data.nama.length < 3) { salah("e-nama", "Nama minimal 3 huruf."); lolos = false; }
  if (data.jabatan === "") { salah("e-jabatan", "Jabatan wajib diisi."); lolos = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { salah("e-email", "Email tidak valid."); lolos = false; }
  if (!/^(\+62|62|0)[0-9\s-]{8,16}$/.test(data.telepon)) { salah("e-telepon", "Nomor telepon tidak valid."); lolos = false; }
  if (data.lokasi === "") { salah("e-lokasi", "Lokasi wajib diisi."); lolos = false; }
  if (data.shift === "") { salah("e-shift", "Shift wajib diisi."); lolos = false; }
  if (!lolos) return;

  simpanProfilAdmin(data);
  tutupModal("modal-profil");
  gambarKerangka();
  tampilkan();
  tampilkanToast("Profil disimpan.");
});

tampilkan();
