"use strict";

const PAGE = {
  dashboard: ["Dashboard", "OVERVIEW"], devices: ["Dispositivos", "USB & HID"],
  rgb: ["Controlo RGB", "LIGHTING"], profiles: ["Perfis", "LOCAL PROFILES"],
  diagnostics: ["Diagnóstico", "REPORTS"], settings: ["Definições", "PREFERENCES"],
  about: ["Sobre", "ABOUT"]
};
const state = { scan: null, profiles: [], color: "#8175F5", version: "0.1.4" };
const el = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function notify(message, error = false) {
  const toast = document.createElement("div");
  toast.className = `toast ${error ? "error" : ""}`;
  toast.textContent = message;
  el("toasts").appendChild(toast);
  window.setTimeout(() => toast.remove(), 3500);
}
function navigate(page) {
  if (!PAGE[page]) return;
  document.querySelectorAll(".page").forEach((node) => node.classList.toggle("active", node.id === `page-${page}`));
  document.querySelectorAll(".nav-item[data-page]").forEach((node) => node.classList.toggle("active", node.dataset.page === page));
  el("page-title").textContent = PAGE[page][0];
  el("crumb").textContent = PAGE[page][1];
}
function status(text, active) {
  el("status-text").textContent = text;
  el("status-note").textContent = active ? "Interfaces encontradas em modo de leitura." : "A deteção é feita em modo de leitura.";
  el("status-dot").classList.toggle("good", Boolean(active));
}
function renderDashboard() {
  const devices = state.scan?.hid?.devices || [];
  if (!state.scan) return;
  const container = el("dashboard-devices");
  if (!devices.length) {
    container.innerHTML = '<article class="device-card"><div class="device-art">⌁</div><div><small>USB / HID</small><h4>Nenhum HID listado</h4><p>Confirma os recetores e tenta atualizar.</p></div><span class="pill pending">Não detetado</span></article><article class="device-card"><div class="device-art cyan-art">▤</div><div><small>WINDOWS PnP</small><h4>Consulta a lista PnP</h4><p>O Windows pode apresentar mais informação.</p></div><span class="pill neutral">Ver detalhes</span></article>';
  } else {
    container.innerHTML = devices.slice(0, 6).map((d) => `<article class="device-card"><div class="device-art">${d.classification.includes("Teclado") ? "▤" : d.classification.includes("Rato") ? "⌁" : "⌘"}</div><div><small>${esc(d.classification.toUpperCase())}</small><h4>${esc(d.product || d.manufacturer || "Dispositivo HID sem nome")}</h4><p>${esc(d.vendorIdHex || "VID —")} · ${esc(d.productIdHex || "PID —")}</p></div><span class="pill success">Detetado</span></article>`).join("");
  }
  el("stat-hid").textContent = state.scan.hid.available ? String(state.scan.hid.count || 0) : "—";
  el("stat-hid-note").textContent = state.scan.hid.available ? "Interfaces enumeradas" : "Enumeração indisponível";
  el("stat-pnp").textContent = state.scan.pnp.available ? String(state.scan.pnp.count || 0) : "—";
  el("stat-pnp-note").textContent = state.scan.pnp.available ? "Entradas PnP presentes" : "Recolha PnP indisponível";
  el("nav-count").textContent = state.scan.hid.available ? String(state.scan.hid.count || 0) : "—";
  const count = (state.scan.hid.count || 0) + (state.scan.pnp.count || 0);
  status(count ? "Dispositivos encontrados" : "Análise concluída", count > 0);
}
function renderHid() {
  const result = state.scan?.hid, container = el("hid-list");
  if (!state.scan) return;
  if (!result?.available || !result.devices?.length) {
    container.className = "device-list empty";
    container.innerHTML = result?.available
      ? '<div class="empty-symbol">⌘</div><h3>Não foram encontrados dispositivos HID</h3><p>Confirma os recetores USB. Alguns dispositivos podem não expor uma interface HID enumerável.</p>'
      : `<div class="empty-symbol">!</div><h3>Enumeração HID indisponível</h3><p>${esc(result?.error || "Confirma a instalação das dependências.")}</p>`;
    return;
  }
  container.className = "device-list";
  const groups = new Map();
  for (const device of result.devices) {
    const key = (device.vendorIdHex || "unknown") + ":" + (device.productIdHex || "unknown");
    groups.set(key, [...(groups.get(key) || []), device]);
  }
  const hasCombinedReceiver = [...groups.values()].some((items) =>
    items.some((d) => d.classification.includes("Teclado")) && items.some((d) => d.classification.includes("Rato"))
  );
  const receiverNote = hasCombinedReceiver
    ? '<div class="notice info"><b>i</b><div><strong>Recetor USB combinado identificado</strong><p>O mesmo VID/PID expõe coleções HID de teclado e rato. Estas linhas representam interfaces lógicas do mesmo recetor, não adaptadores USB separados.</p></div></div>'
    : "";
  container.innerHTML = receiverNote + result.devices.map((d) => `<article class="hid-row"><div class="hid-badge">${d.classification.includes("Teclado") ? "▤" : d.classification.includes("Rato") ? "⌁" : d.vendorDefined ? "◈" : "⌘"}</div><div class="hid-main"><strong>${esc(d.product || "Dispositivo HID sem nome")}</strong><small>${esc(d.manufacturer || "Fabricante não reportado")} · ${esc(d.classification)}${d.vendorDefined ? " (finalidade desconhecida)" : ""}</small></div><div class="hid-meta">VID ${esc(d.vendorIdHex || "—")} / PID ${esc(d.productIdHex || "—")}<br>UP ${esc(d.usagePageHex || "—")} · U ${esc(d.usageHex || "—")} · IF ${esc(d.interfaceNumber ?? "—")}</div><span class="pill success">HID</span></article>`).join("");
}
function renderPnp() {
  const result = state.scan?.pnp, container = el("pnp-list");
  if (!state.scan) return;
  if (!result?.available || !result.devices?.length) {
    container.className = "pnp-list empty compact-empty";
    container.innerHTML = `<p>${esc(result?.note || result?.error || "O Windows não devolveu dispositivos USB/HID presentes.")}</p>`;
    return;
  }
  container.className = "pnp-list";
  container.innerHTML = result.devices.map((d) => `<article class="pnp-row"><strong>${esc(d.name)}</strong><small>${esc(d.class || "Classe desconhecida")} · ${esc(d.status)}<br>${esc(d.vendorIdHex || "VID —")} / ${esc(d.productIdHex || "PID —")} ${esc(d.interface || "")}</small></article>`).join("");
}
function renderHidCapabilities() {
  const result = state.scan?.hidCapabilities;
  const container = el("hid-capabilities");
  const summaryNode = el("capability-summary");
  if (!container || !summaryNode || !state.scan) return;
  if (!result?.available) {
    container.className = "pnp-list empty compact-empty";
    container.innerHTML = "<p>" + esc(result?.error || result?.note || "A consulta nativa de capacidades HID não está disponível.") + "</p>";
    summaryNode.textContent = "Consulta HIDP_GetCaps indisponível.";
    return;
  }
  const interfaces = Array.isArray(result.interfaces) ? result.interfaces : [];
  const summary = result.summary || {};
  summaryNode.textContent = "Interfaces consultadas: " + (summary.readableCount || 0) + "/" + (summary.interfaceCount || interfaces.length) +
    " · Páginas de fabricante: " + (summary.vendorDefinedCount || 0) +
    " · Vendor Output: " + (summary.vendorDefinedWithOutputReportsCount || 0) +
    " · Vendor Feature: " + (summary.vendorDefinedWithFeatureReportsCount || 0);
  if (!interfaces.length) {
    container.className = "pnp-list empty compact-empty";
    container.innerHTML = "<p>O Windows não devolveu interfaces HID para inspecionar nesta análise.</p>";
    return;
  }
  container.className = "pnp-list";
  container.innerHTML = interfaces.map((item) => {
    const readable = item.capabilitiesRead === true;
    const vendor = item.vendorDefined === true;
    const reportLine = readable
      ? "Input " + (Number(item.inputReportByteLength) || 0) + " B · Output " + (Number(item.outputReportByteLength) || 0) + " B · Feature " + (Number(item.featureReportByteLength) || 0) + " B"
      : esc(item.error || "Capacidades indisponíveis");
    const outputCaps = (Number(item.numberOutputButtonCaps) || 0) + (Number(item.numberOutputValueCaps) || 0);
    const featureCaps = (Number(item.numberFeatureButtonCaps) || 0) + (Number(item.numberFeatureValueCaps) || 0);
    const countsLine = readable ? "Caps Output: " + outputCaps + " · Caps Feature: " + featureCaps : "Interface " + esc(item.interfaceNumber ?? "—");
    const hintLine = item.protocolHint
      ? "<br><b>" + esc(item.protocolHint.title) + ":</b> " + esc(item.protocolHint.description)
      : "";
    const label = item.protocolHint ? "Estado/bateria" : (vendor ? "Fabricante · significado desconhecido" : (readable ? "Capacidades lidas" : "Não lida"));
    const pill = vendor ? "pending" : (readable ? "success" : "neutral");
    return '<article class="pnp-row"><strong>' + esc(item.product || "Interface HID") + " · " + esc(item.vendorIdHex || "VID —") + " / " + esc(item.productIdHex || "PID —") + " · " + esc(item.usagePageHex || "UP —") +
      '</strong><small>' + reportLine + "<br>" + countsLine + " · Interface " + esc(item.interfaceNumber ?? "—") + hintLine +
      '</small><span class="pill ' + pill + '">' + label + "</span></article>";
  }).join("");
}
async function scan() {
  const buttons = ["top-scan","side-scan","devices-scan"].map(el).filter(Boolean);
  buttons.forEach((b) => { b.disabled = true; b.dataset.label = b.textContent; b.textContent = "A analisar…"; });
  try {
    state.scan = await window.gafiglow.scanDevices();
    renderDashboard(); renderHid(); renderPnp(); renderHidCapabilities();
    el("scan-time").textContent = `Última análise: ${new Date(state.scan.scannedAt).toLocaleString("pt-PT")}`;
    notify(state.scan.hid.available ? `Análise concluída: ${state.scan.hid.count} interfaces HID.` : "A enumeração HID não está disponível.", !state.scan.hid.available);
  } catch (error) { notify(`Erro na análise: ${error.message}`, true); }
  finally { buttons.forEach((b) => { b.disabled = false; b.textContent = b.dataset.label || "Procurar dispositivos"; }); }
}
function updateColor(value) {
  if (!/^#[0-9A-F]{6}$/i.test(value)) return false;
  state.color = value.toUpperCase();
  el("color-picker").value = state.color; el("color-hex").value = state.color; el("profile-color").value = state.color;
  el("color-stage").style.setProperty("--preview-color", state.color);
  return true;
}
function renderProfiles() {
  el("stat-profiles").textContent = String(state.profiles.length);
  const target = el("profile-list");
  if (!state.profiles.length) {
    target.innerHTML = '<div class="empty"><h3>Ainda não existem perfis</h3><p>Cria um perfil para guardar uma cor de pré-visualização.</p></div>';
    return;
  }
  target.innerHTML = state.profiles.map((p) => `<article class="profile-card" style="--profile-color:${esc(p.color)}"><div class="profile-bar"></div><div class="profile-head"><h3>${esc(p.name)}</h3><span class="pill neutral">LOCAL</span></div><p><code>${esc(p.color)}</code> · Pré-visualização apenas</p><div class="profile-actions"><button class="mini" data-use="${esc(p.id)}">Pré-visualizar</button><button class="mini" data-delete="${esc(p.id)}">Eliminar</button></div></article>`).join("");
  target.querySelectorAll("[data-use]").forEach((button) => button.addEventListener("click", () => {
    const p = state.profiles.find((item) => item.id === button.dataset.use);
    if (p) { updateColor(p.color); navigate("rgb"); notify(`Pré-visualização ${p.name} selecionada.`); }
  }));
  target.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", async () => {
    const result = await window.gafiglow.deleteProfile(button.dataset.delete);
    if (!result.ok) return notify(result.error || "Não foi possível eliminar o perfil.", true);
    state.profiles = result.profiles; renderProfiles(); notify("Perfil eliminado.");
  }));
}
async function addProfile(name, color) {
  const result = await window.gafiglow.saveProfile({ name, color });
  if (!result.ok) return notify(result.error || "Não foi possível guardar o perfil.", true);
  state.profiles = result.profiles; renderProfiles(); notify("Perfil guardado localmente.");
}
function events() {
  document.querySelectorAll(".nav-item[data-page]").forEach((b) => b.addEventListener("click", () => navigate(b.dataset.page)));
  document.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => navigate(b.dataset.go)));
  ["top-scan","side-scan","devices-scan"].forEach((id) => el(id).addEventListener("click", scan));
  el("color-picker").addEventListener("input", (e) => updateColor(e.target.value));
  el("color-hex").addEventListener("change", (e) => {
    if (!updateColor(e.target.value.trim())) { notify("Cor HEX inválida. Usa #RRGGBB.", true); e.target.value = state.color; }
  });
  document.querySelectorAll("[data-color]").forEach((b) => b.addEventListener("click", () => updateColor(b.dataset.color)));
  el("save-color").addEventListener("click", () => { el("profile-color").value = state.color; navigate("profiles"); el("profile-name").focus(); });
  el("create-profile").addEventListener("click", () => {
    const name = el("profile-name").value.trim();
    if (!name) return notify("Escreve um nome para o perfil.", true);
    addProfile(name, el("profile-color").value); el("profile-name").value = "";
  });
  el("export-profiles").addEventListener("click", async () => {
    const r = await window.gafiglow.exportProfiles(); if (r.ok) notify("Perfis exportados."); else if (!r.canceled) notify("Falha ao exportar perfis.", true);
  });
  el("import-profiles").addEventListener("click", async () => {
    const r = await window.gafiglow.importProfiles();
    if (r.ok) { state.profiles = r.profiles; renderProfiles(); notify(`${r.imported} perfil(is) importado(s).`); }
    else if (!r.canceled) notify(r.error || "Falha ao importar perfis.", true);
  });
  el("export-diagnostics").addEventListener("click", async () => {
    const r = await window.gafiglow.exportDiagnostics(); if (r.ok) notify("Relatório exportado."); else if (!r.canceled) notify("Falha ao exportar relatório.", true);
  });
}
async function initialize() {
  events();
  try {
    const initial = await window.gafiglow.getState();
    state.version = initial.version || state.version;
    state.profiles = initial.profiles?.length ? initial.profiles : [
      {id:"preset-cyan",name:"Cyan",color:"#35D9FF"},
      {id:"preset-violet",name:"Violet",color:"#8175F5"},
      {id:"preset-aurora",name:"Aurora",color:"#45D6A1"}
    ];
    el("app-version").textContent = `v${state.version}`;
    el("about-version").textContent = `Versão ${state.version}`;
    renderProfiles(); updateColor(state.color);
  } catch (error) { notify(`Não foi possível inicializar: ${error.message}`, true); }
}
document.addEventListener("DOMContentLoaded", initialize);
