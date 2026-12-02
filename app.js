const STORAGE_KEY = "bistro_reservas_data_v1";

// Datos iniciales simulados
const INITIAL_DATA = [
  {
    id: 101,
    code: "RES-101",
    client: "Valeria Mendoza",
    phone: "78451230",
    email: "valeria.mendoza@correo.com",
    date: "2026-12-05",
    time: "20:00",
    guests: 4,
    zone: "Terraza",
    status: "Confirmada",
    notes: "Celebración de aniversario, mesa tranquila cerca de la baranda."
  },
  {
    id: 102,
    code: "RES-102",
    client: "Carlos Andrés Roca",
    phone: "69120488",
    email: "carlos.roca@empresa.bo",
    date: "2026-12-05",
    time: "13:00",
    guests: 6,
    zone: "Sala Privada VIP",
    status: "Confirmada",
    notes: "Almuerzo ejecutivo, requieren factura a nombre de empresa."
  },
  {
    id: 103,
    code: "RES-103",
    client: "Sofía Torrico",
    phone: "75019283",
    email: "",
    date: "2026-12-06",
    time: "21:00",
    guests: 2,
    zone: "Salón Principal",
    status: "Pendiente",
    notes: "Por confirmar horario exacto de llegada."
  },
  {
    id: 104,
    code: "RES-104",
    client: "Jorge Luis Paniagua",
    phone: "71234987",
    email: "jpaniagua@correo.com",
    date: "2026-12-07",
    time: "19:30",
    guests: 5,
    zone: "Salón Principal",
    status: "Pendiente",
    notes: "Solicitan una silla alta para niño pequeño."
  },
  {
    id: 105,
    code: "RES-105",
    client: "Mariana Justiniano",
    phone: "76390112",
    email: "mariana.j@correo.com",
    date: "2026-12-04",
    time: "20:30",
    guests: 3,
    zone: "Terraza",
    status: "Cancelada",
    notes: "Cliente reprogramará para la próxima semana."
  }
];

let reservations = [];
let currentDetailId = null;
let pendingDeleteId = null;

// Referencias del DOM
const views = {
  list: document.getElementById("view-list"),
  form: document.getElementById("view-form"),
  detail: document.getElementById("view-detail")
};

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  loadReservations();
  bindEvents();
  renderList();
});

function loadReservations() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      reservations = JSON.parse(saved);
    } catch {
      reservations = [...INITIAL_DATA];
    }
  } else {
    reservations = [...INITIAL_DATA];
    saveReservations();
  }
}

function saveReservations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
}

function bindEvents() {
  // Navegación
  document.getElementById("brand-home").addEventListener("click", () => switchView("list"));
  document.getElementById("btn-nav-list").addEventListener("click", () => switchView("list"));
  document.getElementById("btn-nav-new").addEventListener("click", () => openForm());
  document.getElementById("btn-create-from-list").addEventListener("click", () => openForm());

  document.getElementById("btn-back-from-form").addEventListener("click", () => switchView("list"));
  document.getElementById("btn-cancel-form").addEventListener("click", () => switchView("list"));

  document.getElementById("btn-back-from-detail").addEventListener("click", () => switchView("list"));
  document.getElementById("btn-detail-back").addEventListener("click", () => switchView("list"));

  // Filtros en listado
  document.getElementById("search-input").addEventListener("input", renderList);
  document.getElementById("status-filter").addEventListener("change", renderList);
  document.getElementById("btn-reset-demo").addEventListener("click", () => {
    reservations = [...INITIAL_DATA];
    saveReservations();
    renderList();
    showToast("Datos de ejemplo restaurados correctamente.");
  });

  // Formulario
  document.getElementById("reservation-form").addEventListener("submit", handleFormSubmit);

  // Acciones en pantalla de detalle
  document.getElementById("btn-detail-edit").addEventListener("click", () => {
    if (currentDetailId !== null) openForm(currentDetailId);
  });

  document.getElementById("btn-detail-delete").addEventListener("click", () => {
    if (currentDetailId !== null) openDeleteModal(currentDetailId);
  });

  // Modal de eliminación
  document.getElementById("btn-modal-cancel").addEventListener("click", closeDeleteModal);
  document.getElementById("btn-modal-confirm").addEventListener("click", executeDelete);
}

function switchView(viewName) {
  Object.values(views).forEach((section) => section.classList.remove("active"));
  views[viewName].classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==================== RENDERIZADO DEL LISTADO ====================
function renderList() {
  const query = document.getElementById("search-input").value.trim().toLowerCase();
  const statusFilter = document.getElementById("status-filter").value;

  updateStats();

  const filtered = reservations.filter((item) => {
    const matchesSearch =
      item.client.toLowerCase().includes(query) ||
      item.phone.toLowerCase().includes(query) ||
      item.code.toLowerCase().includes(query);
    const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const tbody = document.getElementById("reservations-table-body");
  const mobileList = document.getElementById("reservations-mobile-list");
  const emptyState = document.getElementById("empty-state");

  tbody.innerHTML = "";
  mobileList.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  filtered.forEach((item) => {
    const badgeClass = getBadgeClass(item.status);
    const formattedDate = formatDate(item.date);

    // 1. Fila para Escritorio
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHTML(item.code)}</strong></td>
      <td>
        <span class="cell-main">${escapeHTML(item.client)}</span>
        <span class="cell-sub">Tel: ${escapeHTML(item.phone)}</span>
      </td>
      <td>
        <span class="cell-main">${formattedDate}</span>
        <span class="cell-sub">${escapeHTML(item.time)} hrs</span>
      </td>
      <td>
        <span class="cell-main">${item.guests} ${item.guests === 1 ? "persona" : "personas"}</span>
        <span class="cell-sub">${escapeHTML(item.zone)}</span>
      </td>
      <td><span class="badge ${badgeClass}">${escapeHTML(item.status)}</span></td>
      <td class="text-right">
        <div class="table-actions">
          <button type="button" class="btn btn-outline btn-sm" data-action="detail" data-id="${item.id}">Ver</button>
          <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${item.id}">Editar</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete" data-id="${item.id}">Eliminar</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);

    // 2. Tarjeta para Celular
    const card = document.createElement("article");
    card.className = "mobile-card";
    card.innerHTML = `
      <div class="mobile-card-top">
        <div>
          <span class="mobile-card-code">${escapeHTML(item.code)}</span>
          <h3 class="mobile-card-title">${escapeHTML(item.client)}</h3>
        </div>
        <span class="badge ${badgeClass}">${escapeHTML(item.status)}</span>
      </div>
      <div class="mobile-card-meta">
        <div><strong>Fecha:</strong> ${formattedDate}</div>
        <div><strong>Hora:</strong> ${escapeHTML(item.time)} hrs</div>
        <div><strong>Personas:</strong> ${item.guests}</div>
        <div><strong>Zona:</strong> ${escapeHTML(item.zone)}</div>
      </div>
      <div class="mobile-card-actions">
        <button type="button" class="btn btn-outline btn-sm" data-action="detail" data-id="${item.id}">Ver detalle</button>
        <button type="button" class="btn btn-primary btn-sm" data-action="edit" data-id="${item.id}">Editar</button>
      </div>
    `;
    mobileList.appendChild(card);
  });

  // Delegación de eventos en botones de acciones
  document.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;
      if (action === "detail") openDetail(id);
      if (action === "edit") openForm(id);
      if (action === "delete") openDeleteModal(id);
    });
  });
}

function updateStats() {
  document.getElementById("stat-total").textContent = reservations.length;
  document.getElementById("stat-confirmed").textContent = reservations.filter(
    (r) => r.status === "Confirmada"
  ).length;
  document.getElementById("stat-pending").textContent = reservations.filter(
    (r) => r.status === "Pendiente"
  ).length;
}

// ==================== PANTALLA DE FORMULARIO ====================
function openForm(id = null) {
  clearFormErrors();
  const form = document.getElementById("reservation-form");
  form.reset();

  const heading = document.getElementById("heading-form");
  const submitBtn = document.getElementById("btn-submit-form");

  if (id !== null) {
    const item = reservations.find((r) => r.id === id);
    if (!item) return;

    heading.textContent = `Editar Reserva (${item.code})`;
    submitBtn.textContent = "Guardar Cambios";

    document.getElementById("field-id").value = item.id;
    document.getElementById("field-client").value = item.client;
    document.getElementById("field-phone").value = item.phone;
    document.getElementById("field-email").value = item.email;
    document.getElementById("field-date").value = item.date;
    document.getElementById("field-time").value = item.time;
    document.getElementById("field-guests").value = item.guests;
    document.getElementById("field-zone").value = item.zone;
    document.getElementById("field-status").value = item.status;
    document.getElementById("field-notes").value = item.notes;
  } else {
    heading.textContent = "Nueva Reserva";
    submitBtn.textContent = "Guardar Reserva";
    document.getElementById("field-id").value = "";
    document.getElementById("field-date").value = new Date().toISOString().split("T")[0];
  }

  switchView("form");
}

function validateForm() {
  clearFormErrors();
  let isValid = true;

  const client = document.getElementById("field-client");
  const phone = document.getElementById("field-phone");
  const email = document.getElementById("field-email");
  const date = document.getElementById("field-date");
  const time = document.getElementById("field-time");
  const guests = document.getElementById("field-guests");

  if (client.value.trim().length < 3) {
    setFieldError(client, "error-client", "Ingresa un nombre válido (mínimo 3 caracteres).");
    isValid = false;
  }

  if (!/^[0-9+\s-]{7,15}$/.test(phone.value.trim())) {
    setFieldError(phone, "error-phone", "Ingresa un número de teléfono válido (7 a 15 dígitos).");
    isValid = false;
  }

  if (email.value.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    setFieldError(email, "error-email", "El formato del correo electrónico no es válido.");
    isValid = false;
  }

  if (!date.value) {
    setFieldError(date, "error-date", "Selecciona una fecha para la reserva.");
    isValid = false;
  }

  if (!time.value) {
    setFieldError(time, "error-time", "Selecciona una hora.");
    isValid = false;
  }

  const guestsNum = Number(guests.value);
  if (!guestsNum || guestsNum < 1 || guestsNum > 20) {
    setFieldError(guests, "error-guests", "Debe ser entre 1 y 20 personas.");
    isValid = false;
  }

  return isValid;
}

function setFieldError(inputEl, errorId, message) {
  inputEl.classList.add("is-invalid");
  document.getElementById(errorId).textContent = message;
}

function clearFormErrors() {
  document.querySelectorAll(".form-control").forEach((el) => el.classList.remove("is-invalid"));
  document.querySelectorAll(".error-message").forEach((el) => (el.textContent = ""));
}

function handleFormSubmit(e) {
  e.preventDefault();
  if (!validateForm()) return;

  const rawId = document.getElementById("field-id").value;
  const payload = {
    client: document.getElementById("field-client").value.trim(),
    phone: document.getElementById("field-phone").value.trim(),
    email: document.getElementById("field-email").value.trim(),
    date: document.getElementById("field-date").value,
    time: document.getElementById("field-time").value,
    guests: Number(document.getElementById("field-guests").value),
    zone: document.getElementById("field-zone").value,
    status: document.getElementById("field-status").value,
    notes: document.getElementById("field-notes").value.trim()
  };

  if (rawId) {
    const id = Number(rawId);
    const index = reservations.findIndex((r) => r.id === id);
    if (index !== -1) {
      reservations[index] = { ...reservations[index], ...payload };
      showToast(`Reserva ${reservations[index].code} actualizada.`);
    }
  } else {
    const nextId = reservations.length > 0 ? Math.max(...reservations.map((r) => r.id)) + 1 : 101;
    const newReservation = {
      id: nextId,
      code: `RES-${nextId}`,
      ...payload
    };
    reservations.unshift(newReservation);
    showToast(`Reserva ${newReservation.code} registrada con éxito.`);
  }

  saveReservations();
  renderList();
  switchView("list");
}

// ==================== PANTALLA DE DETALLE ====================
function openDetail(id) {
  const item = reservations.find((r) => r.id === id);
  if (!item) return;

  currentDetailId = id;

  document.getElementById("detail-code").textContent = item.code;
  document.getElementById("heading-detail").textContent = item.client;

  const badge = document.getElementById("detail-status-badge");
  badge.textContent = item.status;
  badge.className = `badge ${getBadgeClass(item.status)}`;

  document.getElementById("detail-phone").textContent = item.phone;
  document.getElementById("detail-email").textContent = item.email || "No especificado";
  document.getElementById("detail-date").textContent = formatDate(item.date);
  document.getElementById("detail-time").textContent = `${item.time} hrs`;
  document.getElementById("detail-guests").textContent = `${item.guests} ${item.guests === 1 ? "persona" : "personas"}`;
  document.getElementById("detail-zone").textContent = item.zone;
  document.getElementById("detail-notes").textContent = item.notes || "Sin observaciones registradas.";

  switchView("detail");
}

// ==================== ELIMINACIÓN & UTILIDADES ====================
function openDeleteModal(id) {
  const item = reservations.find((r) => r.id === id);
  if (!item) return;

  pendingDeleteId = id;
  document.getElementById("modal-message").textContent =
    `Se eliminará permanentemente la reserva ${item.code} a nombre de ${item.client}.`;
  document.getElementById("delete-modal").classList.remove("hidden");
}

function closeDeleteModal() {
  pendingDeleteId = null;
  document.getElementById("delete-modal").classList.add("hidden");
}

function executeDelete() {
  if (pendingDeleteId === null) return;

  const deletedItem = reservations.find((r) => r.id === pendingDeleteId);
  reservations = reservations.filter((r) => r.id !== pendingDeleteId);

  saveReservations();
  closeDeleteModal();
  renderList();
  switchView("list");

  if (deletedItem) {
    showToast(`Reserva ${deletedItem.code} eliminada.`);
  }
}

function getBadgeClass(status) {
  if (status === "Confirmada") return "badge-confirmed";
  if (status === "Pendiente") return "badge-pending";
  return "badge-cancelled";
}

function formatDate(dateStr) {
  if (!dateStr) return "-";
  const [year, month, day] = dateStr.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3000);
}