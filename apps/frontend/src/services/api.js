const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const res = await fetch(url, config);

  let data;
  try {
    data = await res.json();
  } catch {
    const text = await res.text().catch(() => '');
    const err = new Error(
      text
        ? `Server returned ${res.status}: ${text.slice(0, 100)}`
        : `Server returned ${res.status} with no response body`,
    );
    err.status = res.status;
    throw err;
  }

  if (!res.ok) {
    const err = new Error(data.error?.message || 'Request failed');
    err.status = res.status;
    err.code = data.error?.code;
    err.fields = data.error?.fields;
    throw err;
  }

  return data;
}

export function get(endpoint) {
  return request(endpoint, { method: 'GET' });
}

export function post(endpoint, body) {
  return request(endpoint, { method: 'POST', body });
}

export function put(endpoint, body) {
  return request(endpoint, { method: 'PUT', body });
}

export function del(endpoint) {
  return request(endpoint, { method: 'DELETE' });
}
