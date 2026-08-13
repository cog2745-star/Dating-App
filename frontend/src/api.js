const TOKEN_KEY = 'checkin_app_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no body
  }

  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: () => request('/auth/me'),
  updateMe: (payload) => request('/auth/me', { method: 'PATCH', body: payload }),

  spots: () => request('/spots'),
  spot: (id) => request(`/spots/${id}`),
  peopleAtSpot: (id) => request(`/spots/${id}/people`),

  myCheckin: () => request('/checkins/me'),
  checkIn: (spotId) => request('/checkins', { method: 'POST', body: { spotId } }),
  checkOut: () => request('/checkins/checkout', { method: 'POST' }),

  matches: () => request('/matches'),
  match: (id) => request(`/matches/${id}`),
  messages: (matchId) => request(`/matches/${matchId}/messages`),
  sendMessage: (matchId, bodyText) =>
    request(`/matches/${matchId}/messages`, { method: 'POST', body: { body: bodyText } }),
};
