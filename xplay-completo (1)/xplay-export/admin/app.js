// Admin XPlay — vanilla JS
let API = localStorage.getItem("xplay_api") || "";
let token = localStorage.getItem("xplay_admin_token") || null;
let editingVendorId = null;

const $ = (s) => document.querySelector(s);
const show = (el) => el.removeAttribute("hidden");
const hide = (el) => el.setAttribute("hidden", "");

function api(path, opts = {}) {
  const headers = opts.headers || {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(opts.body instanceof FormData) && opts.body) {
    headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(opts.body);
  }
  return fetch(`${API}${path}`, { ...opts, headers }).then(async (r) => {
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
    return data;
  });
}

// Subida con progreso real (XHR)
function uploadWithProgress(path, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API}${path}`);
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress((e.loaded / e.total) * 100);
    };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data.error || `HTTP ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error("Error de red"));
    xhr.send(formData);
  });
}

function renderAuth() {
  if (token && API) {
    hide($("#loginView"));
    show($("#panelView"));
    show($("#userBox"));
    $("#adminEmail").textContent = localStorage.getItem("xplay_admin_email") || "";
    $("#serverBadge").textContent = "● " + API;
    $("#currentServerUrl").textContent = API;
    loadMovies();
  } else {
    show($("#loginView"));
    hide($("#panelView"));
    hide($("#userBox"));
    $("#serverUrl").value = API || "";
  }
}

// Probar conexión sin login
$("#testServerBtn").addEventListener("click", async () => {
  const url = $("#serverUrl").value.trim().replace(/\/+$/, "");
  $("#testMsg").className = "msg";
  $("#testMsg").textContent = "Probando...";
  if (!url) { $("#testMsg").textContent = "Ingresa una URL"; return; }
  try {
    const r = await fetch(`${url}/api/movies`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    $("#testMsg").className = "msg ok";
    $("#testMsg").textContent = `✓ Conectado · ${data.length} película(s)`;
  } catch (e) {
    $("#testMsg").className = "msg err";
    $("#testMsg").textContent = "✗ " + e.message;
  }
});

$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#loginError").textContent = "";
  const url = $("#serverUrl").value.trim().replace(/\/+$/, "");
  if (!url) { $("#loginError").textContent = "Ingresa la URL del servidor"; return; }
  API = url;
  try {
    const data = await api("/api/auth/login", {
      method: "POST",
      body: { email: $("#loginEmail").value, password: $("#loginPassword").value },
    });
    token = data.token;
    localStorage.setItem("xplay_api", API);
    localStorage.setItem("xplay_admin_token", token);
    localStorage.setItem("xplay_admin_email", data.email);
    renderAuth();
  } catch (err) {
    $("#loginError").textContent = err.message;
  }
});

$("#logoutBtn").addEventListener("click", () => {
  token = null;
  localStorage.removeItem("xplay_admin_token");
  localStorage.removeItem("xplay_admin_email");
  // mantenemos xplay_api para no reescribirla cada vez
  renderAuth();
});

$("#copyServerBtn").addEventListener("click", () => {
  navigator.clipboard?.writeText(API);
});

// Tabs
document.querySelectorAll(".tab").forEach((t) => {
  t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
    t.classList.add("active");
    document.querySelectorAll(".tab-panel").forEach((p) => p.setAttribute("hidden", ""));
    $(`#${t.dataset.tab}Tab`).removeAttribute("hidden");
    if (t.dataset.tab === "vendors") loadVendors();
  });
});

// MOVIES
async function loadMovies() {
  try {
    const movies = await api("/api/movies");
    $("#movieCount").textContent = movies.length;
    const list = $("#movieList");
    list.innerHTML = movies.length === 0
      ? `<p style="color:var(--muted)">Sin películas todavía. Sube la primera arriba ↑</p>`
      : movies.map((m) => `
        <div class="movie-item">
          ${m.posterUrl ? `<img src="${m.posterUrl}" alt="${escapeHtml(m.title)}" />` : `<div class="ph">${escapeHtml(m.title)}</div>`}
          <div class="meta">
            <h3>${escapeHtml(m.title)}</h3>
            <p>${escapeHtml(m.category || "—")}</p>
            <div class="actions">
              <a class="btn ghost" href="${m.videoUrl}" target="_blank" rel="noopener">Ver</a>
              <button class="btn danger" data-del="${m._id}">Eliminar</button>
            </div>
          </div>
        </div>`).join("");
    list.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("¿Eliminar esta película del servidor?")) return;
        try {
          await api(`/api/movies/${b.dataset.del}`, { method: "DELETE" });
          loadMovies();
        } catch (e) { alert(e.message); }
      })
    );
  } catch (e) { alert("Error al cargar películas: " + e.message); }
}

$("#reloadMovies").addEventListener("click", loadMovies);

$("#movieForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const progress = $("#uploadProgress");
  const bar = progress.querySelector(".bar");
  const txt = progress.querySelector("span");
  $("#movieMsg").className = "msg";
  $("#movieMsg").textContent = "";
  submitBtn.disabled = true;
  progress.removeAttribute("hidden");
  bar.style.width = "0%"; txt.textContent = "0%";
  try {
    await uploadWithProgress("/api/movies", fd, (pct) => {
      bar.style.width = pct.toFixed(0) + "%";
      txt.textContent = pct.toFixed(0) + "%";
    });
    $("#movieMsg").className = "msg ok";
    $("#movieMsg").textContent = "✓ Subida correctamente. Ya está disponible en la app XPlay.";
    e.target.reset();
    loadMovies();
  } catch (err) {
    $("#movieMsg").className = "msg err";
    $("#movieMsg").textContent = "✗ " + err.message;
  } finally {
    submitBtn.disabled = false;
    setTimeout(() => progress.setAttribute("hidden", ""), 1500);
  }
});

// VENDORS
async function loadVendors() {
  try {
    const vendors = await api("/api/vendors");
    const tbody = $("#vendorTable tbody");
    tbody.innerHTML = vendors.length === 0
      ? `<tr><td colspan="5" style="color:var(--muted);text-align:center;padding:1.5rem">Sin vendedores todavía.</td></tr>`
      : vendors.map((v) => `
        <tr>
          <td>${escapeHtml(v.name)}</td>
          <td>${escapeHtml(v.ip)}</td>
          <td>${escapeHtml(v.number)}</td>
          <td>${escapeHtml(v.country)}</td>
          <td>
            <button class="btn ghost" data-edit='${escapeHtml(JSON.stringify(v))}'>Editar</button>
            <button class="btn danger" data-vdel="${v._id}">Eliminar</button>
          </td>
        </tr>
      `).join("");
    tbody.querySelectorAll("[data-vdel]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("¿Eliminar vendedor?")) return;
        await api(`/api/vendors/${b.dataset.vdel}`, { method: "DELETE" });
        loadVendors();
      })
    );
    tbody.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        const v = JSON.parse(b.dataset.edit);
        editingVendorId = v._id;
        $("#vendorFormTitle").textContent = "Editar vendedor";
        $("#vendorForm").name.value = v.name;
        $("#vendorForm").ip.value = v.ip;
        $("#vendorForm").number.value = v.number;
        $("#vendorForm").country.value = v.country;
      })
    );
  } catch (e) { alert(e.message); }
}

$("#vendorReset").addEventListener("click", () => {
  editingVendorId = null;
  $("#vendorForm").reset();
  $("#vendorFormTitle").textContent = "Nuevo vendedor";
  $("#vendorMsg").textContent = "";
});

$("#vendorForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const body = Object.fromEntries(fd.entries());
  try {
    if (editingVendorId) {
      await api(`/api/vendors/${editingVendorId}`, { method: "PUT", body });
      $("#vendorMsg").className = "msg ok";
      $("#vendorMsg").textContent = "✓ Actualizado";
    } else {
      await api("/api/vendors", { method: "POST", body });
      $("#vendorMsg").className = "msg ok";
      $("#vendorMsg").textContent = "✓ Creado";
    }
    $("#vendorReset").click();
    loadVendors();
  } catch (err) {
    $("#vendorMsg").className = "msg err";
    $("#vendorMsg").textContent = "✗ " + err.message;
  }
});

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])
  );
}

renderAuth();
