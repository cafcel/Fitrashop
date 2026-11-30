/* detail produk */

var params = new URLSearchParams(location.search);
var produk = cariProduk(params.get("id"));
var detail = document.getElementById("detail");

var ukuranDipilih = null;
var warnaDipilih = null;
var jumlah = 1;

if (!produk) {
  detail.innerHTML = '<div class="keranjang-kosong"><h2>Produk tidak ditemukan</h2>' +
    '<p>Produk yang kamu cari mungkin sudah tidak tersedia.</p>' +
    '<a href="katalog.html" class="tombol tombol-hitam">Kembali ke Katalog</a></div>';
} else {
  tampilkanDetail();
}

function tampilkanDetail() {
  document.title = produk.nama + " - FITRA SHOP";
  var habis = produk.stok <= 0;
  ukuranDipilih = produk.ukuran[0].nama;
  warnaDipilih = produk.warna[0];

  var thumb = "";
  if (produk.gambar.length > 1) {
    produk.gambar.forEach(function (g, i) {
      thumb += '<button class="thumb' + (i === 0 ? ' aktif' : '') + '" data-foto="' + g + '"><img src="' + fotoProduk(g) + '" alt=""></button>';
    });
  }

  var harga = '<strong class="harga-besar" id="harga">' + rupiah(produk.harga) + '</strong>';
  if (produk.hargaAsli) {
    harga += '<s class="harga-coret">' + rupiah(produk.hargaAsli) + '</s>' +
      '<span class="chip-hemat">Hemat ' + persenHemat(produk) + '%</span>';
  }

  var tabel = "";
  var ukuranHtml = "";
  produk.ukuran.forEach(function (u, i) {
    tabel += '<tr><td>' + u.nama + '</td><td>' + u.info + '</td></tr>';
    ukuranHtml += '<button class="pilih' + (i === 0 ? ' aktif' : '') + '" data-ukuran="' + u.nama + '">' +
      '<b>' + u.nama + '</b><small>' + u.info + '</small></button>';
  });

  var warnaHtml = "";
  produk.warna.forEach(function (w, i) {
    warnaHtml += '<button class="pilih warna' + (i === 0 ? ' aktif' : '') + '" data-warna="' + w + '">' +
      '<span class="titik-warna" style="background:' + (WARNA[w] || "#ccc") + '"></span>' + w + '</button>';
  });

  var stokTeks = habis
    ? '<span class="stok habis">Stok habis</span>'
    : '<span class="stok">Stok tersedia (sisa ' + produk.stok + ' pcs) · Warna: ' + produk.warna.join(", ") + '</span>';

  detail.innerHTML =
    '<h1 class="judul-halaman">Detail Produk</h1>' +
    '<div class="detail">' +
      '<div class="galeri">' +
        '<div class="foto-utama"><img id="foto-utama" src="' + fotoProduk(produk.gambar[0]) + '" alt="' + produk.nama + '"></div>' +
        (thumb ? '<div class="thumbs" id="thumbs">' + thumb + '</div>' : '') +
      '</div>' +
      '<div class="info">' +
        '<div class="info-atas">' +
          '<span class="badge-bahan">' + produk.bahan + '</span>' +
          '<a href="#ulasan" class="chip-rating">' + (ratingProduk(produk).jumlah ? '<b>★</b> ' + ratingProduk(produk).nilai + ' (' + ratingProduk(produk).jumlah + ' ulasan)' : 'Belum ada ulasan') + '</a>' +
          '<div class="aksi-kecil">' +
            '<button class="tombol-ikon' + (ambilSuka().indexOf(produk.id) !== -1 ? ' suka' : '') + '" id="tombol-suka" aria-label="Sukai"><svg class="ikon"><use href="#ikon-hati"/></svg></button>' +
            '<button class="tombol-ikon" id="tombol-bagikan" aria-label="Bagikan"><svg class="ikon"><use href="#ikon-bagikan"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<p class="label-produk">' + produk.label + ' · ' + namaKategori(produk.kategori) + '</p>' +
        '<h2 class="nama-produk">' + produk.nama + '</h2>' +
        '<div class="harga-baris">' + harga + '</div>' +
        '<p class="stok-baris">' + stokTeks + '</p>' +
        '<h3 class="sub">Tentang Pakaian</h3>' +
        '<p class="deskripsi-produk">' + produk.deskripsi + '</p>' +
        '<div class="baris-judul"><h3 class="sub">Pilih Ukuran</h3>' +
          '<details class="panduan"><summary>Panduan Ukuran</summary>' +
          '<table><tr><th>Ukuran</th><th>Ukuran badan</th></tr>' + tabel + '</table></details></div>' +
        '<div class="pilihan" id="pilih-ukuran">' + ukuranHtml + '</div>' +
        '<h3 class="sub">Pilih Warna</h3>' +
        '<div class="pilihan" id="pilih-warna">' + warnaHtml + '</div>' +
        '<div class="baris-jumlah">' +
          '<b>Jumlah</b>' +
          '<div class="stepper"><button id="kurang" aria-label="Kurangi">−</button>' +
          '<input id="jumlah" value="1" readonly aria-label="Jumlah"><button id="tambah" aria-label="Tambah">+</button></div>' +
          '<small>Tersisa ' + produk.stok + ' pcs</small>' +
        '</div>' +
        '<div class="kotak-putih">' +
          '<label for="catatan"><b>Catatan Pelanggan</b></label>' +
          '<textarea id="catatan" rows="2" placeholder="Contoh: warna cream atau putih, tolong dicek dulu"></textarea>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="bar-bawah"><div class="bar-isi">' +
      '<div><small>Total Estimasi</small><strong id="estimasi">' + rupiah(produk.harga) + '</strong></div>' +
      '<div class="bar-tombol">' +
        '<button class="tombol tombol-garis-hitam" id="tombol-keranjang"' + (habis ? ' disabled' : '') + '>Tambah ke Keranjang</button>' +
        '<button class="tombol tombol-aksen" id="tombol-pesan"' + (habis ? ' disabled' : '') + '>Pesan Sekarang</button>' +
      '</div>' +
    '</div></div>';

  pasangAksi();
  tampilkanUlasan();
  tampilkanSerupa();
}

function perbaruiEstimasi() {
  document.getElementById("jumlah").value = jumlah;
  document.getElementById("estimasi").textContent = rupiah(produk.harga * jumlah);
}

function ambilItem() {
  return {
    id: produk.id,
    ukuran: ukuranDipilih,
    warna: warnaDipilih,
    jumlah: jumlah,
    catatan: document.getElementById("catatan").value.trim()
  };
}

function pasangAksi() {
  /* foto */
  var thumbs = document.getElementById("thumbs");
  if (thumbs) {
    thumbs.addEventListener("click", function (e) {
      var t = e.target.closest(".thumb");
      if (!t) return;
      document.getElementById("foto-utama").src = fotoProduk(t.dataset.foto);
      thumbs.querySelectorAll(".thumb").forEach(function (x) { x.classList.remove("aktif"); });
      t.classList.add("aktif");
    });
  }

  /* ukuran & warna */
  document.getElementById("pilih-ukuran").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    ukuranDipilih = b.dataset.ukuran;
    this.querySelectorAll("button").forEach(function (x) { x.classList.remove("aktif"); });
    b.classList.add("aktif");
  });

  document.getElementById("pilih-warna").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    warnaDipilih = b.dataset.warna;
    this.querySelectorAll("button").forEach(function (x) { x.classList.remove("aktif"); });
    b.classList.add("aktif");
  });

  /* jumlah */
  document.getElementById("kurang").addEventListener("click", function () {
    if (jumlah > 1) jumlah--;
    perbaruiEstimasi();
  });
  document.getElementById("tambah").addEventListener("click", function () {
    if (jumlah < produk.stok) jumlah++;
    perbaruiEstimasi();
  });

  /* suka & bagikan */
  document.getElementById("tombol-suka").addEventListener("click", function () {
    this.classList.toggle("suka", ubahSuka(produk.id));
  });
  document.getElementById("tombol-bagikan").addEventListener("click", function () {
    var tautan = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tautan).then(
        function () { tampilkanToast("Tautan produk disalin"); },
        function () { window.prompt("Salin tautan produk:", tautan); }
      );
    } else {
      window.prompt("Salin tautan produk:", tautan);
    }
  });

  /* keranjang */
  document.getElementById("tombol-keranjang").addEventListener("click", function () {
    tambahKeKeranjang(ambilItem());
    tampilkanToast("Ditambahkan ke keranjang.", "keranjang.html", "Lihat keranjang");
  });
  document.getElementById("tombol-pesan").addEventListener("click", function () {
    tambahKeKeranjang(ambilItem());
    location.href = "checkout.html";
  });
}

/* produk serupa */
function tampilkanSerupa() {
  var daftar = PRODUK.filter(function (p) { return p.id !== produk.id && p.kategori === produk.kategori; });
  PRODUK.forEach(function (p) {
    if (daftar.length < 4 && p.id !== produk.id && daftar.indexOf(p) === -1) daftar.push(p);
  });

  var html = "";
  daftar.slice(0, 4).forEach(function (p) { html += buatKartu(p); });
  var grid = document.getElementById("grid-serupa");
  grid.innerHTML = html;
  pasangTombolSuka(grid);
  document.getElementById("serupa").hidden = false;
}

/* ulasan */
var bintangDipilih = 0;

function gambarBintang(n) {
  var html = "";
  for (var i = 1; i <= 5; i++) html += i <= Math.round(n) ? "★" : '<span class="kosong">★</span>';
  return '<span class="bintang">' + html + '</span>';
}

function sebaran(nilai) {
  if (nilai === 0) return [0, 0, 0, 0, 0];
  var p5 = Math.max(0.3, Math.min(0.95, 0.84 + (nilai - 4.8)));
  var sisa = 1 - p5;
  return [p5, sisa * 0.7, sisa * 0.2, sisa * 0.07, sisa * 0.03];
}

function tampilkanUlasan() {
  var seksi = document.getElementById("ulasan");
  var rating = ratingProduk(produk);
  var saya = ulasanProduk(produk.id);
  var pengguna = ambilPengguna();
  var daftar = saya.slice().reverse().map(function (u) {
    return { nama: u.nama, bintang: u.bintang, waktu: u.waktu, teks: u.teks, saya: true };
  }).concat(produk.ulasan > 0 ? ulasanContohProduk(produk.id) : []);

  var batang = "";
  sebaran(rating.nilai).forEach(function (p, i) {
    batang += '<div class="batang-baris"><span>' + (5 - i) + '</span><div class="batang"><i style="width:' + Math.round(p * 100) + '%"></i></div><span>' + Math.round(p * 100) + '%</span></div>';
  });

  var item = daftar.map(function (u) {
    return '<div class="ulasan-item"><div class="ulasan-atas"><b>' + aman(u.nama) + '</b>' + gambarBintang(u.bintang) +
      (u.saya ? '<span class="tanda-saya">Ulasan Anda</span>' : '') + '<small>' + u.waktu + '</small></div><p>' + aman(u.teks) + '</p></div>';
  }).join("");

  var form;
  if (pengguna) {
    form = '<form class="tulis-ulasan" id="form-ulasan" novalidate><h3>' + (saya.length ? 'Ubah Ulasan Anda' : 'Tulis Ulasan') + '</h3>' +
      '<div class="pilih-bintang" id="pilih-bintang">' + [1, 2, 3, 4, 5].map(function (n) {
        return '<button type="button" data-n="' + n + '" aria-label="' + n + ' bintang">★</button>';
      }).join("") + '</div>' +
      '<textarea id="isi-ulasan" rows="3" placeholder="Ceritakan pengalaman Anda dengan pakaian ini"></textarea>' +
      '<p class="pesan-error" id="error-ulasan"></p>' +
      '<button type="submit" class="tombol tombol-hitam">Kirim Ulasan</button></form>';
  } else {
    form = '<div class="tulis-ulasan"><p class="info-masuk-ulasan"><a href="login.html" id="masuk-ulasan">Masuk</a> untuk menulis ulasan.</p></div>';
  }

  seksi.innerHTML = '<div class="wadah"><h2>Ulasan Pembeli</h2><div class="ulasan-isi">' +
    '<div class="ringkas-ulasan"><div class="nilai-besar">' + rating.nilai + ' <small>/ 5</small></div>' + gambarBintang(rating.nilai) +
      '<p class="jumlah-ulasan">' + rating.jumlah + ' ulasan</p>' + batang + '</div>' +
    '<div><div id="daftar-ulasan">' + (item || '<p class="info-masuk-ulasan">Belum ada ulasan untuk pakaian ini.</p>') + '</div>' + form + '</div></div></div>';
  seksi.hidden = false;

  var masuk = document.getElementById("masuk-ulasan");
  if (masuk) masuk.addEventListener("click", function () {
    localStorage.setItem("fitrashop_setelah_login", "produk.html?id=" + produk.id + "#ulasan");
  });

  var formUlasan = document.getElementById("form-ulasan");
  if (!formUlasan) return;

  bintangDipilih = saya.length ? saya[0].bintang : 0;
  if (saya.length) document.getElementById("isi-ulasan").value = saya[0].teks;
  warnaiBintang();

  document.getElementById("pilih-bintang").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    bintangDipilih = Number(b.dataset.n);
    warnaiBintang();
  });

  formUlasan.addEventListener("submit", function (e) {
    e.preventDefault();
    var teks = document.getElementById("isi-ulasan").value.trim();
    var error = document.getElementById("error-ulasan");
    if (bintangDipilih === 0) { error.textContent = "Pilih jumlah bintang dulu."; return; }
    if (teks.length < 5) { error.textContent = "Tulis ulasan minimal 5 huruf."; return; }

    var semua = ambilUlasanSaya().filter(function (u) { return !(u.produk === produk.id && u.email === pengguna.email); });
    semua.push({ produk: produk.id, email: pengguna.email, nama: pengguna.nama.split(" ")[0], bintang: bintangDipilih, teks: teks, waktu: "Baru saja" });
    localStorage.setItem("fitrashop_ulasan", JSON.stringify(semua));
    tampilkanUlasan();
    tampilkanToast("Terima kasih, ulasan tersimpan.");
  });
}

function warnaiBintang() {
  document.querySelectorAll("#pilih-bintang button").forEach(function (b) {
    b.classList.toggle("nyala", Number(b.dataset.n) <= bintangDipilih);
  });
}
