/* fungsi admin (dipakai semua halaman admin) */

var AKUN_ADMIN = { email: "admin@fitrashop.com", sandi: "admin123" };
var KUNCI_ADMIN = "fitrashop_admin";
var KUNCI_PROFIL_ADMIN = "fitrashop_admin_profil";

var PROFIL_AWAL = {
  nama: "Admin Fitra",
  jabatan: "Pemilik & Admin Butik",
  email: "admin@fitrashop.com",
  telepon: "+62 823-3464-1331",
  lokasi: "Malang, Indonesia",
  shift: "Pagi - Sore (08.00 - 17.00 WIB)"
};

function adminMasuk() {
  return localStorage.getItem(KUNCI_ADMIN) === "ya";
}

function wajibAdmin() {
  if (!adminMasuk()) location.href = "admin-login.html";
}

function keluarAdmin() {
  localStorage.removeItem(KUNCI_ADMIN);
  location.href = "admin-login.html";
}

function ambilProfilAdmin() {
  var p = null;
  try { p = JSON.parse(localStorage.getItem(KUNCI_PROFIL_ADMIN)); } catch (e) {}
  return Object.assign({}, PROFIL_AWAL, p || {});
}

function simpanProfilAdmin(p) {
  localStorage.setItem(KUNCI_PROFIL_ADMIN, JSON.stringify(p));
}

/* pesanan yang sudah dibayar tapi belum dikonfirmasi */
function perluKonfirmasi() {
  return ambilPesanan().filter(function (p) { return p.dibayar && !p.terkonfirmasi; });
}

function waktuLalu(iso) {
  if (!iso) return "-";
  var menit = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (menit < 1) return "baru saja";
  if (menit < 60) return menit + " mnt lalu";
  if (menit < 1440) return Math.round(menit / 60) + " jam lalu";
  return Math.round(menit / 1440) + " hari lalu";
}

function statusStok(p) {
  if (p.stok <= 0) return "habis";
  if (p.stok <= 5) return "menipis";
  return "aman";
}

function namaMetode(p) {
  return p.metode === "qris" ? "QRIS" : "Transfer " + (cariBank(p.bank) ? cariBank(p.bank).nama : "");
}

/* pesan kecil */
function tampilkanToast(teks) {
  var toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = teks;
  toast.classList.add("tampil");
  clearTimeout(toast.pewaktu);
  toast.pewaktu = setTimeout(function () { toast.classList.remove("tampil"); }, 3000);
}

/* kotak dialog: buka dan tutup dengan id */
function bukaModal(id) { document.getElementById(id).hidden = false; }
function tutupModal(id) { document.getElementById(id).hidden = true; }

document.addEventListener("click", function (e) {
  if (e.target.matches("[data-tutup]") || e.target.classList.contains("modal")) {
    var m = e.target.closest(".modal");
    if (m) m.hidden = true;
  }
});
