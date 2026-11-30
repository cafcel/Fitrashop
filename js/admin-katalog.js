/* katalog dan stok */

var saring = "semua";
var kata = "";
var sedangEdit = null;
var fotoBaru = "";
var idHapus = 0;

var SET_UKURAN = [
  { nama: "Atasan / Outer pria (S - XL)", isi: UKURAN_ATAS },
  { nama: "Atasan / Dress wanita (S - XL)", isi: UKURAN_WANITA },
  { nama: "Celana (28 - 34)", isi: UKURAN_CELANA },
  { nama: "Rok (S - XL)", isi: UKURAN_ROK }
];

/* isi pilihan form */
document.getElementById("f-kategori").innerHTML = KATEGORI.map(function (k) {
  return '<option value="' + k.id + '">' + k.nama + '</option>';
}).join("");

document.getElementById("f-ukuran").innerHTML = SET_UKURAN.map(function (u, i) {
  return '<option value="' + i + '">' + u.nama + '</option>';
}).join("");

document.getElementById("f-warna").innerHTML = Object.keys(WARNA).map(function (w) {
  return '<label><input type="checkbox" value="' + w + '"><i style="background:' + WARNA[w] + '"></i>' + w + '</label>';
}).join("");

function saatCari(k) {
  kata = k;
  tampilkan();
}

/* tabel */
function tampilkan() {
  var semua = PRODUK.slice();

  document.getElementById("tab-kategori").innerHTML =
    '<button type="button" data-kat="semua" class="' + (saring === "semua" ? "aktif" : "") + '">Semua<b>' + semua.length + '</b></button>' +
    KATEGORI.map(function (k) {
      var n = semua.filter(function (p) { return p.kategori === k.id; }).length;
      return '<button type="button" data-kat="' + k.id + '" class="' + (saring === k.id ? "aktif" : "") + '">' + k.nama + '<b>' + n + '</b></button>';
    }).join("");

  var hasil = semua.filter(function (p) {
    var cocok = (p.nama + " " + p.label + " " + p.bahan).toLowerCase().indexOf(kata) !== -1;
    return (saring === "semua" || p.kategori === saring) && cocok;
  });

  document.getElementById("produk-kosong").hidden = hasil.length > 0;
  document.getElementById("isi-tabel").innerHTML = hasil.map(function (p) {
    var s = statusStok(p);
    var lencana = { aman: '<span class="lencana hijau">Stok Aman</span>', menipis: '<span class="lencana kuning">Stok Menipis</span>', habis: '<span class="lencana merah">Habis</span>' }[s];
    return '<tr class="' + s + '">' +
      '<td><div class="sel-produk"><img src="' + fotoProduk(p.gambar[0]) + '" alt=""><div><b>' + aman(p.nama) + '</b><small>ID ' + p.id + ' · ' + aman(p.label) + ' · ' + aman(p.bahan) + '</small></div></div></td>' +
      '<td>' + namaKategori(p.kategori) + '</td>' +
      '<td class="harga-sel"><b>' + rupiah(p.harga) + '</b>' + (p.hargaAsli ? '<small>' + rupiah(p.hargaAsli) + '</small>' : '') + '</td>' +
      '<td><div class="stepper" data-id="' + p.id + '"><button type="button" data-aksi="kurang" aria-label="Kurangi stok">−</button>' +
        '<input type="number" min="0" value="' + p.stok + '" aria-label="Stok"><button type="button" data-aksi="tambah" aria-label="Tambah stok">+</button></div></td>' +
      '<td>' + lencana + '</td>' +
      '<td><div class="aksi-sel">' + (s !== "aman" ? '<button type="button" class="restock" data-aksi="restock" data-id="' + p.id + '">+10 Stok</button>' : '') +
        '<button type="button" data-aksi="edit" data-id="' + p.id + '">Ubah</button>' +
        '<button type="button" class="hapus" data-aksi="hapus" data-id="' + p.id + '">Hapus</button></div></td></tr>';
  }).join("");
}

function ubahStok(id, stok) {
  var p = cariProduk(id);
  if (!p) return;
  stok = Math.max(0, Math.floor(Number(stok)) || 0);
  simpanProduk(Object.assign({}, p, { stok: stok }));
  PRODUK = PRODUK.map(function (x) { return x.id === id ? Object.assign({}, x, { stok: stok }) : x; });
}

document.getElementById("tab-kategori").addEventListener("click", function (e) {
  var t = e.target.closest("button");
  if (!t) return;
  saring = t.dataset.kat;
  tampilkan();
});

var tabel = document.getElementById("isi-tabel");

tabel.addEventListener("click", function (e) {
  var t = e.target.closest("button[data-aksi]");
  if (!t) return;
  var aksi = t.dataset.aksi;
  var kotakStok = t.closest(".stepper");
  var id = Number(kotakStok ? kotakStok.dataset.id : t.dataset.id);
  var p = cariProduk(id);

  if (aksi === "kurang" || aksi === "tambah") {
    ubahStok(id, p.stok + (aksi === "tambah" ? 1 : -1));
    tampilkan();
  }
  if (aksi === "restock") {
    ubahStok(id, p.stok + 10);
    tampilkan();
    tampilkanToast("Stok " + p.nama + " ditambah 10.");
  }
  if (aksi === "edit") bukaForm(p);
  if (aksi === "hapus") {
    idHapus = id;
    document.getElementById("hapus-info").textContent = p.nama + " akan dihapus dari katalog website.";
    bukaModal("modal-hapus");
  }
});

/* stok diketik langsung */
tabel.addEventListener("change", function (e) {
  if (e.target.tagName !== "INPUT") return;
  ubahStok(Number(e.target.closest(".stepper").dataset.id), e.target.value);
  tampilkan();
  tampilkanToast("Stok diperbarui.");
});

document.getElementById("ya-hapus").addEventListener("click", function () {
  hapusProduk(idHapus);
  PRODUK = PRODUK.filter(function (x) { return x.id !== idHapus; });
  tutupModal("modal-hapus");
  tampilkan();
  tampilkanToast("Pakaian dihapus.");
});

/* form tambah / ubah */
var form = document.getElementById("form-produk");

function bukaForm(p) {
  sedangEdit = p || null;
  fotoBaru = "";
  form.reset();
  hapusSemuaError();
  document.getElementById("judul-form").textContent = p ? "Ubah Pakaian" : "Tambah Pakaian";

  var gambar = document.getElementById("f-pratinjau");
  gambar.hidden = !p;
  if (p) gambar.src = fotoProduk(p.gambar[0]);

  if (p) {
    document.getElementById("f-nama").value = p.nama;
    document.getElementById("f-kategori").value = p.kategori;
    document.getElementById("f-label").value = p.label;
    document.getElementById("f-harga").value = p.harga;
    document.getElementById("f-asli").value = p.hargaAsli || "";
    document.getElementById("f-stok").value = p.stok;
    document.getElementById("f-bahan").value = p.bahan;
    document.getElementById("f-deskripsi").value = p.deskripsi;
    var idx = SET_UKURAN.findIndex(function (u) { return JSON.stringify(u.isi) === JSON.stringify(p.ukuran); });
    document.getElementById("f-ukuran").value = idx === -1 ? 0 : idx;
  }
  document.querySelectorAll("#f-warna input").forEach(function (c) {
    c.checked = p ? p.warna.indexOf(c.value) !== -1 : false;
  });
  bukaModal("modal-produk");
}

document.getElementById("tambah-produk").addEventListener("click", function () { bukaForm(null); });

function hapusSemuaError() {
  form.querySelectorAll(".salah").forEach(function (i) { i.classList.remove("salah"); });
  form.querySelectorAll(".pesan-error").forEach(function (p) { p.textContent = ""; });
}

function salah(id, pesan) {
  var el = document.getElementById(id);
  el.classList.add("salah");
  el.parentElement.querySelector(".pesan-error").textContent = pesan;
}

/* foto dikecilkan dulu supaya muat di penyimpanan */
document.getElementById("f-foto").addEventListener("change", function () {
  var berkas = this.files[0];
  document.getElementById("error-foto").textContent = "";
  if (!berkas) return;
  if (berkas.type.indexOf("image/") !== 0) {
    document.getElementById("error-foto").textContent = "File harus berupa gambar.";
    this.value = "";
    return;
  }
  var baca = new FileReader();
  baca.onload = function () {
    var gbr = new Image();
    gbr.onload = function () {
      var sisi = 700, skala = Math.min(1, sisi / Math.max(gbr.width, gbr.height));
      var kanvas = document.createElement("canvas");
      kanvas.width = Math.round(gbr.width * skala);
      kanvas.height = Math.round(gbr.height * skala);
      kanvas.getContext("2d").drawImage(gbr, 0, 0, kanvas.width, kanvas.height);
      fotoBaru = kanvas.toDataURL("image/jpeg", 0.8);
      var pratinjau = document.getElementById("f-pratinjau");
      pratinjau.src = fotoBaru;
      pratinjau.hidden = false;
    };
    gbr.src = baca.result;
  };
  baca.readAsDataURL(berkas);
});

form.addEventListener("submit", function (e) {
  e.preventDefault();
  hapusSemuaError();

  var nama = document.getElementById("f-nama").value.trim();
  var label = document.getElementById("f-label").value.trim();
  var bahan = document.getElementById("f-bahan").value.trim();
  var harga = Number(document.getElementById("f-harga").value);
  var asli = Number(document.getElementById("f-asli").value) || 0;
  var stokTeks = document.getElementById("f-stok").value;
  var deskripsi = document.getElementById("f-deskripsi").value.trim();
  var warna = Array.prototype.map.call(document.querySelectorAll("#f-warna input:checked"), function (c) { return c.value; });
  var lolos = true;

  if (nama.length < 3) { salah("f-nama", "Nama pakaian minimal 3 huruf."); lolos = false; }
  if (label === "") { salah("f-label", "Isi jenis pakaian."); lolos = false; }
  if (bahan === "") { salah("f-bahan", "Isi bahan pakaian."); lolos = false; }
  if (!(harga > 0)) { salah("f-harga", "Harga harus lebih dari 0."); lolos = false; }
  if (asli && asli <= harga) { salah("f-asli", "Harga coret harus lebih besar dari harga."); lolos = false; }
  if (stokTeks === "" || Number(stokTeks) < 0) { salah("f-stok", "Isi stok (0 atau lebih)."); lolos = false; }
  if (deskripsi.length < 10) { salah("f-deskripsi", "Deskripsi minimal 10 huruf."); lolos = false; }
  if (warna.length === 0) { document.getElementById("error-warna").textContent = "Pilih minimal satu warna."; lolos = false; }
  if (!sedangEdit && fotoBaru === "") { document.getElementById("error-foto").textContent = "Pilih foto pakaian."; lolos = false; }
  if (!lolos) return;

  var produk = Object.assign({
    ulasan: 0, rating: 0
  }, sedangEdit || {}, {
    id: sedangEdit ? sedangEdit.id : idProdukBaru(),
    nama: nama,
    kategori: document.getElementById("f-kategori").value,
    label: label,
    bahan: bahan,
    harga: harga,
    hargaAsli: asli,
    stok: Math.floor(Number(stokTeks)),
    warna: warna,
    ukuran: SET_UKURAN[Number(document.getElementById("f-ukuran").value)].isi,
    deskripsi: deskripsi,
    gambar: fotoBaru ? [fotoBaru] : (sedangEdit ? sedangEdit.gambar : [])
  });

  try {
    simpanProduk(produk);
  } catch (err) {
    document.getElementById("error-foto").textContent = "Penyimpanan penuh, pakai foto yang lebih kecil.";
    return;
  }

  var ada = false;
  PRODUK = PRODUK.map(function (x) { if (x.id === produk.id) { ada = true; return produk; } return x; });
  if (!ada) PRODUK.push(produk);

  tutupModal("modal-produk");
  tampilkan();
  tampilkanToast(sedangEdit ? "Perubahan disimpan." : "Pakaian baru ditambahkan.");
});

tampilkan();
