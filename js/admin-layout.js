/* kerangka admin: sidebar dan bar atas */

wajibAdmin();

var IKON = {
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pesanan: '<path d="M4 4h16v5H4z"/><path d="M5 9v11h14V9"/><path d="M10 13h4"/>',
  katalog: '<path d="M12 4a2 2 0 0 1 2 2c0 1-1 1.5-2 2v1"/><path d="M12 9l9 6a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 15z"/>',
  pengiriman: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  laporan: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16l4-5 3 3 5-7"/>',
  bel: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
  cari: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  web: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  keluar: '<path d="M9 4H4v16h5"/><path d="M16 8l4 4-4 4"/><path d="M20 12H9"/>'
};

function ikon(nama) {
  return '<svg class="ikon-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + IKON[nama] + '</svg>';
}

var MENU = [
  { id: "pesanan",    nama: "Pesanan Masuk",       href: "admin-pesanan.html" },
  { id: "katalog",    nama: "Katalog & Stok",      href: "admin-katalog.html" },
  { id: "pengiriman", nama: "Pengiriman",          href: "admin-pengiriman.html" },
  { id: "laporan",    nama: "Laporan",             href: "admin-laporan.html" },
  { id: "profil",     nama: "Profil Admin",        href: "admin-profil.html" }
];

function gambarKerangka() {
  var aktif = document.body.dataset.menu;
  var profil = ambilProfilAdmin();
  var jumlah = perluKonfirmasi().length;

  var menu = MENU.map(function (m) {
    return '<a href="' + m.href + '" class="' + (m.id === aktif ? "aktif" : "") + '">' + ikon(m.id) + '<span>' + m.nama + '</span>' +
      (m.id === "pesanan" && jumlah ? '<em class="angka">' + jumlah + '</em>' : "") + '</a>';
  }).join("");

  document.getElementById("sidebar").innerHTML =
    '<a href="admin-pesanan.html" class="logo-admin">FITRA SHOP<small>Panel Admin</small></a>' +
    '<div class="shift"><i></i>Shift aktif: ' + aman(profil.shift) + '</div>' +
    '<nav class="menu-admin">' + menu + '</nav>' +
    '<div class="menu-bawah"><a href="index.html" target="_blank">' + ikon("web") + '<span>Lihat Website</span></a>' +
    '<button type="button" id="tombol-keluar-admin">' + ikon("keluar") + '<span>Keluar</span></button></div>';

  document.getElementById("topbar").innerHTML =
    '<label class="cari-admin">' + ikon("cari") + '<input type="search" id="cari-global" placeholder="Cari kode pesanan, nama pelanggan, atau produk..." aria-label="Cari"></label>' +
    '<a href="admin-pesanan.html" class="bel" aria-label="Pesanan perlu konfirmasi">' + ikon("bel") + (jumlah ? '<em class="angka">' + jumlah + '</em>' : "") + '</a>' +
    '<a href="admin-profil.html" class="akun-admin"><span class="avatar">' + aman(profil.nama.charAt(0).toUpperCase()) + '</span>' +
    '<span><b>' + aman(profil.nama) + '</b><small>Admin</small></span></a>';

  document.getElementById("tombol-keluar-admin").addEventListener("click", keluarAdmin);

  var cari = document.getElementById("cari-global");
  cari.addEventListener("input", function () {
    if (typeof saatCari === "function") saatCari(cari.value.trim().toLowerCase());
  });
  cari.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && typeof saatCari !== "function") {
      location.href = "admin-pesanan.html?cari=" + encodeURIComponent(cari.value.trim());
    }
  });
}

gambarKerangka();

/* angka notifikasi ikut berubah */
window.addEventListener("storage", function (e) {
  if (e.key !== KUNCI_PESANAN) return;
  var nilai = document.getElementById("cari-global").value;
  gambarKerangka();
  document.getElementById("cari-global").value = nilai;
});
