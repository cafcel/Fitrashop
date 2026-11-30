/* login admin */

if (adminMasuk()) location.href = "admin-pesanan.html";

var form = document.getElementById("form-admin");

function salah(id, pesan) {
  var el = document.getElementById(id);
  el.classList.add("salah");
  el.parentElement.querySelector(".pesan-error").textContent = pesan;
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  form.querySelectorAll(".salah").forEach(function (i) { i.classList.remove("salah"); });
  form.querySelectorAll(".pesan-error").forEach(function (p) { p.textContent = ""; });

  var email = document.getElementById("email").value.trim();
  var sandi = document.getElementById("sandi").value;
  var lolos = true;

  if (email === "") { salah("email", "Email wajib diisi."); lolos = false; }
  if (sandi === "") { salah("sandi", "Kata sandi wajib diisi."); lolos = false; }
  if (!lolos) return;

  if (email.toLowerCase() === AKUN_ADMIN.email && sandi === AKUN_ADMIN.sandi) {
    localStorage.setItem(KUNCI_ADMIN, "ya");
    location.href = "admin-pesanan.html";
  } else {
    document.getElementById("error-umum").textContent = "Email atau kata sandi admin salah.";
  }
});
