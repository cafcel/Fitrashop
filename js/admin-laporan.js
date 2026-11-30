/* laporan */

function singkat(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(".0", "") + " jt";
  if (n >= 1000) return Math.round(n / 1000) + " rb";
  return String(n);
}

function kunciHari(d) {
  return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
}

function tampilkan() {
  var semua = ambilPesanan();
  var lunas = semua.filter(function (p) { return p.terkonfirmasi; });

  var pendapatan = 0, barang = 0;
  lunas.forEach(function (p) {
    pendapatan += p.total;
    p.item.forEach(function (i) { barang += i.jumlah; });
  });

  var ringkas = [
    ["Pendapatan", rupiah(pendapatan), true],
    ["Pesanan dikonfirmasi", lunas.length, false],
    ["Pakaian terjual", barang + " pcs", false],
    ["Menunggu konfirmasi", perluKonfirmasi().length, false]
  ];
  document.getElementById("ringkas-laporan").innerHTML = ringkas.map(function (r) {
    return '<div class="stat ' + (r[2] ? "sorot" : "") + '"><small>' + r[0] + '</small><b>' + r[1] + '</b></div>';
  }).join("");

  /* 7 hari terakhir */
  var hari = [], i;
  for (i = 6; i >= 0; i--) {
    var d = new Date();
    d.setDate(d.getDate() - i);
    hari.push({ d: d, k: kunciHari(d), total: 0 });
  }
  lunas.forEach(function (p) {
    var k = kunciHari(new Date(p.waktu[1] || p.dibuat));
    hari.forEach(function (h) { if (h.k === k) h.total += p.total; });
  });
  var maks = Math.max.apply(null, hari.map(function (h) { return h.total; })) || 1;
  document.getElementById("grafik-hari").innerHTML = hari.map(function (h) {
    return '<div class="kolom-g ' + (h.total ? "" : "kosong") + '">' + (h.total ? '<span>' + singkat(h.total) + '</span>' : '') +
      '<i style="height:' + Math.max(1, Math.round(h.total / maks * 140)) + 'px"></i></div>';
  }).join("") ;
  var label = document.createElement("div");
  label.className = "label-g";
  label.innerHTML = hari.map(function (h) { return '<span>' + tanggalPendek(h.d) + '</span>'; }).join("");
  var lama = document.querySelector(".label-g");
  if (lama) lama.remove();
  document.getElementById("grafik-hari").after(label);

  /* per kategori dan terlaris */
  var perKat = {}, perProduk = {};
  KATEGORI.forEach(function (k) { perKat[k.id] = 0; });
  lunas.forEach(function (p) {
    p.item.forEach(function (it) {
      var prod = cariProduk(it.id);
      var kat = prod ? prod.kategori : "";
      if (kat in perKat) perKat[kat] += it.jumlah;
      perProduk[it.id] = perProduk[it.id] || { nama: it.nama, gambar: it.gambar, jumlah: 0, id: it.id };
      perProduk[it.id].jumlah += it.jumlah;
    });
  });
  var maksKat = Math.max.apply(null, KATEGORI.map(function (k) { return perKat[k.id]; })) || 1;
  document.getElementById("grafik-kategori").innerHTML = KATEGORI.map(function (k) {
    return '<div class="baris-kat"><div><span>' + k.nama + '</span><b>' + perKat[k.id] + ' pcs</b></div>' +
      '<div class="batang"><i style="width:' + Math.round(perKat[k.id] / maksKat * 100) + '%"></i></div></div>';
  }).join("");

  var urut = Object.keys(perProduk).map(function (k) { return perProduk[k]; })
    .sort(function (a, b) { return b.jumlah - a.jumlah; }).slice(0, 5);
  document.getElementById("terlaris").innerHTML = urut.length ? urut.map(function (p) {
    return '<li><img src="' + fotoProduk(p.gambar) + '" alt=""><span>' + aman(p.nama) + '<small>' + p.jumlah + ' pcs terjual</small></span></li>';
  }).join("") : '<li class="kosong-kecil">Belum ada penjualan.</li>';

  var tipis = PRODUK.filter(function (p) { return p.stok <= 5; }).sort(function (a, b) { return a.stok - b.stok; }).slice(0, 6);
  document.getElementById("menipis").innerHTML = tipis.length ? tipis.map(function (p) {
    return '<li><img src="' + fotoProduk(p.gambar[0]) + '" alt=""><span>' + aman(p.nama) + '<small>' + (p.stok === 0 ? "Habis" : "Sisa " + p.stok + " pcs") + '</small></span><a href="admin-katalog.html">Atur stok</a></li>';
  }).join("") : '<li class="kosong-kecil">Semua stok aman.</li>';
}

window.addEventListener("storage", tampilkan);
tampilkan();
