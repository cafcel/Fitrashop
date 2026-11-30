/* favorit */

var gridFavorit = document.getElementById("grid-favorit");
var kosongFavorit = document.getElementById("favorit-kosong");

function tampilkanFavorit() {
  var id = ambilSuka();
  var daftar = [];
  id.forEach(function (i) {
    var p = cariProduk(i);
    if (p) daftar.push(p);
  });

  var html = "";
  daftar.forEach(function (p) { html += buatKartu(p); });
  gridFavorit.innerHTML = html;
  kosongFavorit.hidden = daftar.length > 0;
  document.getElementById("jumlah-favorit").textContent = daftar.length ? daftar.length + " pakaian" : "";
}

tampilkanFavorit();
pasangTombolSuka(gridFavorit);

/* hapus kartu saat hati dilepas */
gridFavorit.addEventListener("click", function (e) {
  if (e.target.closest("[data-suka]")) setTimeout(tampilkanFavorit, 0);
});
