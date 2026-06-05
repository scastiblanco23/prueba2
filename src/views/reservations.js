import { api } from '../api.js';
import { auth } from '../auth.js';
import { navigate } from '../router.js';

let reservations = [];
let spaces = [];

function layout(content) {
  const user = auth.getUser();
  const isAdmin = auth.isAdmin();

  return `
    <header>
      <h1>Reservas</h1>
      <div class="header-right">
        <span>${user.name} (${user.role})</span>
        ${isAdmin ? '<a href="#/admin">Panel Admin</a>' : ''}
        <button id="logout-btn">Salir</button>
      </div>
    </header>
    <main>${content}</main>`;
}

function hasConflict(spaceId, date, start, end, excludeId = null) {
  return reservations.some((r) => {
    if (r.id === excludeId) return false;
    if (r.spaceId !== spaceId || r.date !== date) return false;
    if (r.status === 'Rechazada' || r.status === 'Cancelada') return false;
    return start < r.endTime && end > r.startTime;
  });
}

function canEdit(reservation) {
  const user = auth.getUser();
  if (auth.isAdmin()) return true;
  return reservation.userId === user.id && reservation.status === 'Pendiente';
}

function canCancel(reservation) {
  const user = auth.getUser();
  if (auth.isAdmin()) return true;
  return reservation.userId === user.id;
}

function reservationRow(r) {
  const user = auth.getUser();
  const isAdmin = auth.isAdmin();
  const isOwner = r.userId === user.id;

  let actions = '';

  if (canEdit(r)) {
    actions += `<button class="btn-edit" data-id="${r.id}">Editar</button>`;
  }

  if (canCancel(r) && r.status !== 'Cancelada') {
    actions += `<button class="btn-cancel" data-id="${r.id}">Cancelar</button>`;
  }

  if (isAdmin) {
    if (r.status === 'Pendiente') {
      actions += `<button class="btn-approve" data-id="${r.id}">Aprobar</button>`;
      actions += `<button class="btn-reject" data-id="${r.id}">Rechazar</button>`;
    }
    actions += `<button class="btn-delete" data-id="${r.id}">Eliminar</button>`;
  }

  return `
    <tr>
      <td>${r.id}</td>
      ${isAdmin ? `<td>${r.userName}</td>` : ''}
      <td>${r.spaceName}</td>
      <td>${r.date}</td>
      <td>${r.startTime} - ${r.endTime}</td>
      <td>${r.reason}</td>
      <td><span class="status status-${r.status.toLowerCase()}">${r.status}</span></td>
      <td class="actions">${actions}</td>
    </tr>`;
}

function formHtml(reservation = null) {
  const spaceOptions = spaces
    .filter((s) => s.status === 'Disponible')
    .map((s) => `<option value="${s.id}" ${reservation?.spaceId === s.id ? 'selected' : ''}>${s.name} (${s.type})</option>`)
    .join('');

  return `
    <div class="form-box">
      <h2>${reservation ? 'Editar reserva' : 'Nueva reserva'}</h2>
      <form id="reservation-form">
        <input type="hidden" id="res-id" value="${reservation?.id || ''}" />
        <label>Espacio</label>
        <select id="res-space" required>${spaceOptions}</select>
        <label>Fecha</label>
        <input type="date" id="res-date" required value="${reservation?.date || ''}" />
        <label>Hora inicio</label>
        <input type="time" id="res-start" required value="${reservation?.startTime || ''}" />
        <label>Hora fin</label>
        <input type="time" id="res-end" required value="${reservation?.endTime || ''}" />
        <label>Motivo</label>
        <input type="text" id="res-reason" required value="${reservation?.reason || ''}" placeholder="Motivo de la reserva" />
        <p id="form-error" class="error hidden"></p>
        <div class="form-actions">
          <button type="submit">${reservation ? 'Guardar' : 'Crear'}</button>
          <button type="button" id="cancel-form">Cancelar</button>
        </div>
      </form>
    </div>`;
}

async function loadData() {
  const all = await api.getReservations();
  spaces = await api.getSpaces();

  if (auth.isAdmin()) {
    reservations = all;
  } else {
    reservations = all.filter((r) => r.userId === auth.getUser().id);
  }
}

function bindEvents(container, showForm = false, editId = null) {
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    auth.logout();
    navigate('/login');
  });

  document.getElementById('new-btn')?.addEventListener('click', () => {
    renderReservations(container, true);
  });

  document.getElementById('cancel-form')?.addEventListener('click', () => {
    renderReservations(container);
  });

  document.getElementById('reservation-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('form-error');
    errorEl.classList.add('hidden');

    const id = document.getElementById('res-id').value;
    const spaceId = Number(document.getElementById('res-space').value);
    const date = document.getElementById('res-date').value;
    const startTime = document.getElementById('res-start').value;
    const endTime = document.getElementById('res-end').value;
    const reason = document.getElementById('res-reason').value.trim();

    if (startTime >= endTime) {
      errorEl.textContent = 'La hora de fin debe ser mayor a la de inicio';
      errorEl.classList.remove('hidden');
      return;
    }

    const space = spaces.find((s) => s.id === spaceId);

    if (hasConflict(spaceId, date, startTime, endTime, id ? Number(id) : null)) {
      errorEl.textContent = 'Ya existe una reserva para ese espacio y horario';
      errorEl.classList.remove('hidden');
      return;
    }

    const user = auth.getUser();
    const data = {
      userId: user.id,
      userName: user.name,
      spaceId,
      spaceName: space.name,
      date,
      startTime,
      endTime,
      reason,
      status: id ? undefined : 'Pendiente',
    };

    try {
      if (id) {
        const existing = reservations.find((r) => r.id === Number(id));
        if (!canEdit(existing)) {
          errorEl.textContent = 'No puedes editar esta reserva';
          errorEl.classList.remove('hidden');
          return;
        }
        delete data.status;
        await api.updateReservation(id, data);
      } else {
        await api.createReservation(data);
      }
      renderReservations(container);
    } catch {
      errorEl.textContent = 'Error al guardar la reserva';
      errorEl.classList.remove('hidden');
    }
  });

  container.querySelectorAll('.btn-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = reservations.find((x) => x.id === Number(btn.dataset.id));
      renderReservations(container, true, r);
    });
  });

  container.querySelectorAll('.btn-cancel').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = reservations.find((x) => x.id === Number(btn.dataset.id));
      if (r.status === 'Aprobada' || r.status === 'Pendiente') {
        await api.updateReservation(r.id, { status: 'Cancelada' });
        renderReservations(container);
      }
    });
  });

  container.querySelectorAll('.btn-approve').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api.updateReservation(btn.dataset.id, { status: 'Aprobada' });
      renderReservations(container);
    });
  });

  container.querySelectorAll('.btn-reject').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api.updateReservation(btn.dataset.id, { status: 'Rechazada' });
      renderReservations(container);
    });
  });

  container.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (confirm('¿Eliminar esta reserva?')) {
        await api.deleteReservation(btn.dataset.id);
        renderReservations(container);
      }
    });
  });
}

export async function renderReservations(container, showForm = false, editReservation = null) {
  try {
    await loadData();
  } catch {
    container.innerHTML = layout('<p class="error">No se pudo cargar. ¿Está json-server corriendo?</p>');
    return;
  }

  const isAdmin = auth.isAdmin();
  const editRes = editReservation;

  const table = `
    <div class="toolbar">
      <h2>${isAdmin ? 'Todas las reservas' : 'Mis reservas'}</h2>
      <button id="new-btn">+ Nueva reserva</button>
    </div>
    ${showForm ? formHtml(editRes) : ''}
    <table>
      <thead>
        <tr>
          <th>ID</th>
          ${isAdmin ? '<th>Usuario</th>' : ''}
          <th>Espacio</th>
          <th>Fecha</th>
          <th>Horario</th>
          <th>Motivo</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${reservations.length ? reservations.map(reservationRow).join('') : '<tr><td colspan="8">No hay reservas</td></tr>'}
      </tbody>
    </table>`;

  container.innerHTML = layout(table);
  bindEvents(container, showForm, editRes?.id);
}

export async function renderAdmin(container) {
  await renderReservations(container);
}
