/* Tiny API wrapper around fetch — with Bearer token support */
const API_BASE = (location.origin && location.protocol.startsWith('http'))
  ? `${location.origin}/api`
  : 'http://localhost:5000/api';

function authHeaders() {
  try {
    const stored = localStorage.getItem('wanderly_auth');
    const token  = stored ? JSON.parse(stored).token : null;
    return token ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
                 : { 'Content-Type': 'application/json' };
  } catch { return { 'Content-Type': 'application/json' }; }
}

async function request(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: authHeaders(),
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

const api = {
  // Trips
  listTrips:   ()         => request('/trips'),
  getTrip:     (id)       => request(`/trips/${id}`),
  createTrip:  (data)     => request('/trips',      { method: 'POST', body: data }),
  updateTrip:  (id, data) => request(`/trips/${id}`, { method: 'PUT',  body: data }),
  deleteTrip:  (id)       => request(`/trips/${id}`, { method: 'DELETE' }),

  // Destinations
  addDestination:    (tripId, data)           => request(`/trips/${tripId}/destinations`,           { method: 'POST',   body: data }),
  deleteDestination: (tripId, destId)         => request(`/trips/${tripId}/destinations/${destId}`, { method: 'DELETE' }),

  // Accommodations
  addAccommodation:    (tripId, destId, data)         => request(`/trips/${tripId}/destinations/${destId}/accommodations`,           { method: 'POST',   body: data }),
  deleteAccommodation: (tripId, destId, accId)        => request(`/trips/${tripId}/destinations/${destId}/accommodations/${accId}`, { method: 'DELETE' }),

  // Activities
  addActivity:    (tripId, destId, data)      => request(`/trips/${tripId}/destinations/${destId}/activities`,           { method: 'POST',   body: data }),
  deleteActivity: (tripId, destId, actId)     => request(`/trips/${tripId}/destinations/${destId}/activities/${actId}`, { method: 'DELETE' }),
};
