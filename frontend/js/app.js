/* =========================================================
   Wanderly · main app
   ========================================================= */

const state = {
  trips: [],
  selectedId: null,
};

// ---------- Helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const fmtDate = (d) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return d; }
};

function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

// ---------- Theme ----------
function initTheme() {
  const saved = localStorage.getItem('wanderly-theme') || 'dark';
  document.documentElement.dataset.theme = saved;
  $('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('wanderly-theme', next);
  });
}

// ---------- Modals ----------
function openModal(id) {
  $('#modalBackdrop').classList.remove('hidden');
  $(`#${id}`).classList.remove('hidden');
}
function closeModals() {
  $('#modalBackdrop').classList.add('hidden');
  $$('.modal').forEach((m) => m.classList.add('hidden'));
}

function initModals() {
  $('#modalBackdrop').addEventListener('click', closeModals);
  $$('[data-close]').forEach((b) => b.addEventListener('click', closeModals));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModals(); });
}

// ---------- Data ----------
async function loadTrips() {
  try {
    state.trips = await api.listTrips();
    renderTrips();
    renderPlanner();
    updateStats();
  } catch (e) {
    console.error(e);
    toast('Cannot reach server. Is the backend running on port 5000?', 'error');
  }
}

function updateStats() {
  $('#statTrips').textContent = state.trips.length;
  let dest = 0, act = 0;
  state.trips.forEach((t) => {
    dest += t.destinations.length;
    t.destinations.forEach((d) => { act += d.activities.length; });
  });
  $('#statDest').textContent = dest;
  $('#statAct').textContent = act;
}

// ---------- Render Trips ----------
function renderTrips() {
  const grid = $('#tripsGrid');
  const empty = $('#tripsEmpty');
  grid.innerHTML = '';

  if (state.trips.length === 0) {
    empty.classList.remove('hidden');
    grid.classList.add('hidden');
    return;
  }
  empty.classList.add('hidden');
  grid.classList.remove('hidden');

  state.trips.forEach((t) => {
    const totalCost = t.destinations.reduce((sum, d) => {
      return sum +
        d.accommodations.reduce((s, a) => s + (a.cost || 0), 0) +
        d.activities.reduce((s, a) => s + (a.cost || 0), 0);
    }, 0);

    const card = document.createElement('div');
    card.className = 'trip-card' + (t._id === state.selectedId ? ' active' : '');
    card.innerHTML = `
      <div class="emoji">${t.coverEmoji || '🌍'}</div>
      <h3>${escapeHtml(t.title)}</h3>
      <div class="dates">${fmtDate(t.startDate)} ${t.endDate ? '· ' + fmtDate(t.endDate) : ''}</div>
      <div class="meta">
        <span>📍 <strong>${t.destinations.length}</strong> stops</span>
        <span>💸 <strong>₹${totalCost.toLocaleString()}</strong></span>
      </div>
    `;
    card.addEventListener('click', () => selectTrip(t._id));
    grid.appendChild(card);
  });
}

function selectTrip(id) {
  state.selectedId = id;
  renderTrips();
  renderPlanner();
  $('#planner').scrollIntoView({ behavior: 'smooth' });
}

// ---------- Render Planner ----------
function renderPlanner() {
  const view = $('#plannerView');
  const empty = $('#plannerEmpty');
  const trip = state.trips.find((t) => t._id === state.selectedId);

  if (!trip) {
    view.classList.add('hidden');
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  view.classList.remove('hidden');

  $('#plannerTitle').textContent = `${trip.coverEmoji || '🌍'} ${trip.title}`;
  $('#plannerDates').textContent = trip.startDate
    ? `${fmtDate(trip.startDate)} — ${fmtDate(trip.endDate) || 'TBD'}`
    : 'Dates not set';
  $('#plannerDesc').textContent = trip.description || '';

  const list = $('#destinationsList');
  list.innerHTML = '';
  if (trip.destinations.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-emoji">📍</div><h3>No destinations yet</h3><p>Add your first stop above.</p></div>`;
    return;
  }

  trip.destinations.forEach((d) => {
    const card = document.createElement('div');
    card.className = 'dest-card';
    card.innerHTML = `
      <div class="dest-head">
        <div>
          <h4>${escapeHtml(d.city)}${d.country ? ', ' + escapeHtml(d.country) : ''}</h4>
          <div class="sub">${fmtDate(d.arrival)} ${d.departure ? '→ ' + fmtDate(d.departure) : ''}</div>
        </div>
        <div class="dest-actions">
          <button class="btn btn-danger-ghost" data-del-dest="${d._id}">Remove</button>
        </div>
      </div>
      <div class="subgrid">
        <div class="sub-section">
          <h5>🏨 Accommodations <button class="btn btn-ghost" data-add-acc="${d._id}">+ Add</button></h5>
          <div class="item-list">
            ${d.accommodations.length === 0
              ? `<div class="empty-mini">No stays yet</div>`
              : d.accommodations.map((a) => `
                <div class="item">
                  <div class="info">
                    <strong>${escapeHtml(a.name)}</strong>
                    <small>${escapeHtml(a.address || '')} ${a.checkIn ? '· ' + fmtDate(a.checkIn) : ''} ${a.checkOut ? '→ ' + fmtDate(a.checkOut) : ''}</small>
                  </div>
                  ${a.cost ? `<span class="cost">₹${a.cost.toLocaleString()}</span>` : ''}
                  <button class="del" data-del-acc="${d._id}|${a._id}" title="Delete">✕</button>
                </div>
              `).join('')}
          </div>
        </div>
        <div class="sub-section">
          <h5>🎟️ Activities <button class="btn btn-ghost" data-add-act="${d._id}">+ Add</button></h5>
          <div class="item-list">
            ${d.activities.length === 0
              ? `<div class="empty-mini">No activities yet</div>`
              : d.activities.map((a) => `
                <div class="item">
                  <div class="info">
                    <strong>${escapeHtml(a.title)}</strong>
                    <small>${a.date ? fmtDate(a.date) : ''} ${a.time ? '· ' + a.time : ''} ${a.location ? '· ' + escapeHtml(a.location) : ''}</small>
                  </div>
                  ${a.cost ? `<span class="cost">₹${a.cost.toLocaleString()}</span>` : ''}
                  <button class="del" data-del-act="${d._id}|${a._id}" title="Delete">✕</button>
                </div>
              `).join('')}
          </div>
        </div>
      </div>
    `;
    list.appendChild(card);
  });

  // wire up dynamic buttons
  $$('[data-add-acc]', list).forEach((b) =>
    b.addEventListener('click', () => openAccModal(b.dataset.addAcc))
  );
  $$('[data-add-act]', list).forEach((b) =>
    b.addEventListener('click', () => openActModal(b.dataset.addAct))
  );
  $$('[data-del-dest]', list).forEach((b) =>
    b.addEventListener('click', () => deleteDestination(b.dataset.delDest))
  );
  $$('[data-del-acc]', list).forEach((b) =>
    b.addEventListener('click', () => {
      const [destId, accId] = b.dataset.delAcc.split('|');
      deleteAccommodation(destId, accId);
    })
  );
  $$('[data-del-act]', list).forEach((b) =>
    b.addEventListener('click', () => {
      const [destId, actId] = b.dataset.delAct.split('|');
      deleteActivity(destId, actId);
    })
  );
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// ---------- Forms ----------
function formData(form) {
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = v; });
  return data;
}

function openTripModal() {
  $('#tripForm').reset();
  $('#tripModalTitle').textContent = 'New Trip';
  openModal('tripModal');
}

function openAccModal(destId) {
  $('#accForm').reset();
  $('#accForm').destId.value = destId;
  openModal('accModal');
}
function openActModal(destId) {
  $('#actForm').reset();
  $('#actForm').destId.value = destId;
  openModal('actModal');
}

async function deleteDestination(destId) {
  if (!confirm('Remove this destination and everything in it?')) return;
  try {
    await api.deleteDestination(state.selectedId, destId);
    toast('Destination removed');
    await loadTrips();
  } catch (e) { toast(e.message, 'error'); }
}
async function deleteAccommodation(destId, accId) {
  try {
    await api.deleteAccommodation(state.selectedId, destId, accId);
    toast('Accommodation removed');
    await loadTrips();
  } catch (e) { toast(e.message, 'error'); }
}
async function deleteActivity(destId, actId) {
  try {
    await api.deleteActivity(state.selectedId, destId, actId);
    toast('Activity removed');
    await loadTrips();
  } catch (e) { toast(e.message, 'error'); }
}

// ---------- Wire-up ----------
function init() {
  initTheme();
  initModals();

  $('#year').textContent = new Date().getFullYear();

  // Mobile menu
  $('#menuBtn').addEventListener('click', () => $('.navbar').classList.toggle('open'));
  $$('.nav-link').forEach((a) => a.addEventListener('click', () => $('.navbar').classList.remove('open')));

  // Smooth scroll buttons
  $$('[data-scroll]').forEach((b) =>
    b.addEventListener('click', () => $(b.dataset.scroll).scrollIntoView({ behavior: 'smooth' }))
  );

  // New trip
  $('#newTripBtn').addEventListener('click', openTripModal);
  $('#emptyNewTrip').addEventListener('click', openTripModal);

  // Trip form
  $('#tripForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = formData(e.target);
    delete data.id;
    try {
      const t = await api.createTrip(data);
      toast('Trip created!');
      closeModals();
      await loadTrips();
      selectTrip(t._id);
    } catch (err) { toast(err.message, 'error'); }
  });

  // Add destination
  $('#addDestBtn').addEventListener('click', () => {
    $('#destForm').reset();
    openModal('destModal');
  });
  $('#destForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api.addDestination(state.selectedId, formData(e.target));
      toast('Destination added!');
      closeModals();
      await loadTrips();
    } catch (err) { toast(err.message, 'error'); }
  });

  // Accommodation form
  $('#accForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = formData(e.target);
    const destId = data.destId; delete data.destId;
    data.cost = Number(data.cost) || 0;
    try {
      await api.addAccommodation(state.selectedId, destId, data);
      toast('Accommodation added!');
      closeModals();
      await loadTrips();
    } catch (err) { toast(err.message, 'error'); }
  });

  // Activity form
  $('#actForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = formData(e.target);
    const destId = data.destId; delete data.destId;
    data.cost = Number(data.cost) || 0;
    try {
      await api.addActivity(state.selectedId, destId, data);
      toast('Activity added!');
      closeModals();
      await loadTrips();
    } catch (err) { toast(err.message, 'error'); }
  });

  // Delete trip
  $('#deleteTripBtn').addEventListener('click', async () => {
    if (!state.selectedId) return;
    if (!confirm('Delete this trip permanently?')) return;
    try {
      await api.deleteTrip(state.selectedId);
      state.selectedId = null;
      toast('Trip deleted');
      await loadTrips();
    } catch (err) { toast(err.message, 'error'); }
  });

  loadTrips();
}

document.addEventListener('DOMContentLoaded', init);
