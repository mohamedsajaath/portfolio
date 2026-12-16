// Receives the "Start a project" form from sajaath.com and creates a task in the ClickUp intake list.
// Settings: CLICKUP_TOKEN (secret), CLICKUP_LIST_ID and ALLOWED_ORIGINS (wrangler.toml).

// Custom field and dropdown option IDs, taken from the ClickUp "Project Intake Form".
// If an option is renamed in ClickUp its ID stays the same; a new option has to be added here and in index.html.
const FIELD = {
  name: '9a94543b-8390-4e1f-b649-d2508e3ada76',
  email: '004130bb-7cf5-49c3-8d85-09fcdf80b330',
  website: 'deef3e4a-6704-417c-9487-a3512390cacd',
  help: '1bd07470-1d35-41a6-8f01-dd3c53e315ce',
  budget: '80a7dc6c-96fd-4fc2-9995-c8f5a08f968c',
  start: '25203575-df89-47ca-b3d8-170971b192ba',
  collab: '72de9fe8-b642-45b3-985c-696683cba5b4',
};

const OPTIONS = {
  help: {
    'Store redesign or new build': 'f26d763c-63d7-45b2-ad43-b87b0096c9a1',
    'Speed optimization & CRO': '06bde055-b8c1-4570-a970-4ced6c368a95',
    'Custom features & integrations': 'c703aba3-0c0d-419d-815e-6c25688386c3',
    'White-label agency support': 'cfb23ad5-8ee8-411c-b66b-6c6959e1cbfd',
    'Other': '7a5b85d0-a05b-483e-9cf8-f166b0a03c72',
  },
  start: {
    'ASAP': '57debc7c-c569-477d-ab51-8beb5c8b4cd1',
    'Within 2–4 weeks': '71cd7aa9-a59a-4f28-8b83-6da909011da4',
    'Within 1–3 months': '0d3aaaa1-53ba-43d9-af4f-9d918a49491f',
    'Flexible / still planning': '6a2d4535-72a0-4ee6-8f46-a6475189a762',
  },
  collab: {
    'One-off project': 'be32aabb-1063-45de-bc67-4a279b895164',
    'Ongoing monthly retainer': '478bc3f4-55e6-460b-bbbb-33080683fc82',
    'Long-term agency partnership': '8be7cd90-25ae-4747-96be-0ba874fe15d5',
    'Not sure yet': 'a06ba7fa-f1a0-423d-8651-68adf5b272ff',
  },
};

const MAX_BODY = 20000;

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

function cleanUrl(value) {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.hostname.includes('.') ? url.href : '';
  } catch {
    return '';
  }
}

function validate(body) {
  const data = {
    name: text(body.name, 120),
    email: text(body.email, 200),
    company: text(body.company, 160),
    website: cleanUrl(text(body.website, 500)),
    details: text(body.details, 8000),
    budget: Number(body.budget),
    help: text(body.help, 80),
    start: text(body.start, 80),
    collab: text(body.collab, 80),
  };
  const bad = [];
  if (!data.name) bad.push('name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) bad.push('email');
  if (!data.website) bad.push('website');
  if (!data.details) bad.push('details');
  if (!(data.budget > 0 && data.budget < 1e9)) bad.push('budget');
  for (const key of Object.keys(OPTIONS)) if (!Object.hasOwn(OPTIONS[key], data[key])) bad.push(key);
  return { data, bad };
}

function createTask(env, task) {
  return fetch(`https://api.clickup.com/api/v2/list/${env.CLICKUP_LIST_ID}/task`, {
    method: 'POST',
    headers: { Authorization: env.CLICKUP_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
}

async function saveInquiry(env, data) {
  const name = data.company || data.name;
  let res = await createTask(env, {
    name,
    description: data.details,
    custom_fields: Object.entries(FIELD).map(([key, id]) => ({
      id,
      value: OPTIONS[key] ? OPTIONS[key][data[key]] : data[key],
    })),
  });

  // A field or option was changed in ClickUp: still save the lead, with every answer in the description.
  if (res.status === 400) {
    console.error('ClickUp refused the custom fields', await res.text());
    res = await createTask(env, {
      name,
      description: [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Website: ${data.website}`,
        `Help with: ${data.help}`,
        `Budget: $${data.budget}`,
        `Start: ${data.start}`,
        `Collaboration: ${data.collab}`,
        '',
        data.details,
      ].join('\n'),
    });
  }
  if (!res.ok) console.error('ClickUp error', res.status, await res.text());
  return res.ok;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean).includes(origin);
    const headers = { Vary: 'Origin', ...(allowed && { 'Access-Control-Allow-Origin': origin }) };
    const reply = (status, body) => Response.json(body, { status, headers });

    if (!allowed) return reply(403, { ok: false, error: 'origin' });
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...headers,
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }
    if (request.method !== 'POST') return reply(405, { ok: false, error: 'method' });

    if (env.LIMITER) {
      const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
      if (!success) return reply(429, { ok: false, error: 'rate' });
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return reply(413, { ok: false, error: 'size' });
      body = JSON.parse(raw);
    } catch {
      return reply(400, { ok: false, error: 'json' });
    }
    if (!body || typeof body !== 'object') return reply(400, { ok: false, error: 'json' });

    // hidden field that people never see; only bots fill it in
    if (body.trap) return reply(400, { ok: false, error: 'spam' });

    const { data, bad } = validate(body);
    if (bad.length) return reply(422, { ok: false, error: 'fields', fields: bad });

    try {
      return (await saveInquiry(env, data)) ? reply(200, { ok: true }) : reply(502, { ok: false, error: 'clickup' });
    } catch (err) {
      console.error('ClickUp unreachable', err);
      return reply(502, { ok: false, error: 'clickup' });
    }
  },
};
