// Product admin. There is no server: GitHub is the back end.
// The owner's GitHub access key is encrypted with their password and kept only
// in this browser. GitHub itself refuses any change made without a valid key.
import { productErrors, catalogueErrors } from './validate.js';

const { repo, base } = document.body.dataset;
const API = `https://api.github.com/repos/${repo}`;
const STORE = 'aphrodites-admin';
const BRANCH = 'main';
const $ = (id) => document.getElementById(id);

let token = '';
let products = [];
let editing = null; // product being edited, or null for a new one
let photo = null; // { full, thumb, preview } when a new photo was chosen
let slugTouched = false;

/* ── Password and key ─────────────────────────────────────── */

const b64 = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveKey(password, salt) {
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function lockAway(secret, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await deriveKey(password, salt), new TextEncoder().encode(secret));
  localStorage.setItem(STORE, JSON.stringify({ salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) }));
}
async function unlock(password) {
  const s = JSON.parse(localStorage.getItem(STORE));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(s.iv) }, await deriveKey(password, unb64(s.salt)), unb64(s.data));
  return new TextDecoder().decode(plain);
}

/* ── GitHub ───────────────────────────────────────────────── */

async function gh(path, { method = 'GET', body, raw = false } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method,
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}`, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach GitHub. Check your internet connection and try again.');
  }
  if (!res.ok) {
    const messages = {
      401: 'GitHub did not accept this access key. If it has expired, create a new one and set up this device again.',
      403: 'Your access key is not allowed to change this website. It needs “Contents: Read and write”.',
      404: 'Your access key cannot see the website’s repository. Check that the repository was selected when it was created.',
    };
    throw Object.assign(new Error(messages[res.status] ?? `GitHub returned an error (${res.status}). Try again.`), { status: res.status });
  }
  return raw ? res.text() : res.json();
}

const readProducts = async (ref) => JSON.parse(await gh(`/contents/products.json?ref=${ref}`, { raw: true }));

// Applies `change` to the newest product list and saves it, with any image
// changes, as one commit. If someone else saved in between, starts over.
async function save(message, change, images = []) {
  const blobs = [];
  for (const f of images) blobs.push({ path: f.path, mode: '100644', type: 'blob', sha: (await gh('/git/blobs', { method: 'POST', body: { content: f.content, encoding: 'base64' } })).sha });

  for (let attempt = 0; ; attempt++) {
    const head = (await gh(`/git/ref/heads/${BRANCH}`)).object.sha;
    const before = await readProducts(head);
    const after = change(structuredClone(before));
    const errors = catalogueErrors(after);
    if (errors.length) throw new Error(errors.join(' '));

    // Remove uploaded photos that nothing uses any more.
    const used = new Set(after.map((p) => p.image_url));
    const removed = before
      .filter((p) => !used.has(p.image_url) && p.image_url.startsWith('/images/products/'))
      .flatMap((p) => [p.image_url, thumbOf(p.image_url)])
      .map((url) => ({ path: `static${url}`, mode: '100644', type: 'blob', sha: null }));

    const baseTree = (await gh(`/git/commits/${head}`)).tree.sha;
    const tree = await gh('/git/trees', {
      method: 'POST',
      body: { base_tree: baseTree, tree: [{ path: 'products.json', mode: '100644', type: 'blob', content: JSON.stringify(after, null, 2) + '\n' }, ...blobs, ...removed] },
    });
    const commit = await gh('/git/commits', { method: 'POST', body: { message, tree: tree.sha, parents: [head] } });
    try {
      await gh(`/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: commit.sha, force: false } });
    } catch (e) {
      if ((e.status === 422 || e.status === 409) && attempt < 3) continue;
      throw e;
    }
    products = after;
    watchPublish(commit.sha);
    return;
  }
}

let watching = 0;
async function watchPublish(sha) {
  const run = ++watching;
  setStatus('Saved. Publishing to the website, usually about a minute…');
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 6000));
    if (run !== watching) return;
    try {
      const job = (await gh(`/actions/runs?head_sha=${sha}&per_page=1`)).workflow_runs[0];
      if (job?.status !== 'completed') continue;
      if (job.conclusion === 'success') return setStatus('Your changes are live on the website.', 'good');
      return setStatus('Saved, but the website could not be updated. The previous version is still showing.', 'bad');
    } catch {
      /* try again on the next round */
    }
  }
  setStatus('Saved. Publishing is taking longer than usual; check the website in a few minutes.');
}

/* ── Screens ──────────────────────────────────────────────── */

function show(name) {
  for (const s of ['setup', 'login', 'list', 'edit']) $(s).hidden = s !== name;
  $('lock').hidden = name === 'setup' || name === 'login';
  window.scrollTo(0, 0);
}
function setStatus(text, kind = '') {
  $('status').textContent = text;
  $('status').className = kind;
}
function fail(form, message) {
  form.querySelector('.error').textContent = message;
}
// Runs a form's work once at a time, showing progress and errors in the form.
function onSubmit(form, work) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = form.querySelector('[type=submit]');
    const label = button.textContent;
    fail(form, '');
    button.disabled = true;
    button.textContent = button.dataset.busy;
    try {
      await work();
    } catch (err) {
      fail(form, err.message);
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}

async function open() {
  products = await readProducts(BRANCH);
  renderList();
  show('list');
}

onSubmit($('setup'), async () => {
  const password = $('new-password').value;
  if (password !== $('new-password-2').value) throw new Error('The two passwords do not match.');
  token = $('token').value.trim();
  try {
    await readProducts(BRANCH);
    const probe = await gh('/git/blobs', { method: 'POST', body: { content: 'access check', encoding: 'utf-8' } }); // harmless; proves write access
    if (!probe.sha) throw new Error('GitHub did not accept the access key.');
    await lockAway(token, password);
  } catch (e) {
    token = '';
    throw e;
  }
  $('setup').reset();
  await open();
});

onSubmit($('login'), async () => {
  try {
    token = await unlock($('password').value);
  } catch {
    throw new Error('That password is not right.');
  }
  $('login').reset();
  await open();
});

$('lock').addEventListener('click', () => location.reload());
$('forget').addEventListener('click', () => {
  if (!confirm('Remove the saved access key from this browser? You will need a new key and password to sign in again.')) return;
  localStorage.removeItem(STORE);
  show('setup');
});

/* ── Product list ─────────────────────────────────────────── */

const thumbOf = (url) => url.replace(/(\.\w+)$/, '-thumb$1');
const money = (n) => `R${n.toFixed(2)}`;
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
// New photos are on GitHub a little before they are on the website.
function photoEl(url) {
  const image = el('img', { alt: '', width: 72, height: 72, src: base + thumbOf(url).slice(1) });
  image.addEventListener('error', () => (image.src = `https://raw.githubusercontent.com/${repo}/${BRANCH}/static${thumbOf(url)}`), { once: true });
  return image;
}

function renderList() {
  renderTodo();
  $('count').textContent = products.length === 1 ? '1 product' : `${products.length} products`;
  $('rows').replaceChildren(
    ...products.map((p) => {
      const box = el('input', { type: 'checkbox', checked: p.in_stock });
      box.setAttribute('role', 'switch');
      box.setAttribute('aria-label', `${p.title} in stock`);
      const label = el('span', { textContent: p.in_stock ? 'In stock' : 'Out of stock' });
      box.addEventListener('change', () => toggleStock(p.id, box.checked));
      const edit = el('button', { type: 'button', className: 'ghost', textContent: 'Edit' });
      edit.setAttribute('aria-label', `Edit ${p.title}`);
      edit.addEventListener('click', () => openEditor(p));
      return el('li', {}, photoEl(p.image_url), el('div', { className: 'what' }, el('strong', { textContent: p.title }), el('span', { textContent: `${money(p.price_zar)} · ${p.category}` })), el('label', { className: 'switch' }, box, label), edit);
    })
  );
}

async function toggleStock(id, inStock) {
  const controls = document.querySelectorAll('#list button, #list input');
  controls.forEach((c) => (c.disabled = true));
  setStatus('Saving…');
  try {
    const { title } = products.find((p) => p.id === id);
    let was;
    await save(`${title}: ${inStock ? 'in stock' : 'out of stock'}`, (list) => {
      const p = list.find((x) => x.id === id);
      if (!p) throw new Error('This product was deleted somewhere else. Reload the page.');
      was = { ...p };
      p.in_stock = inStock;
      return list;
    });
    remind(was, products.find((p) => p.id === id));
  } catch (e) {
    watching++;
    setStatus(e.message, 'bad');
  }
  controls.forEach((c) => (c.disabled = false));
  renderList();
}

/* ── Reminders for WhatsApp and Google, which are updated by hand ── */

const TODO = 'aphrodites-admin-todo';
const readTodo = () => JSON.parse(localStorage.getItem(TODO) ?? '{}');
// Works out what the other catalogues need after a save. `before` is null for a
// new product and `after` is null for a deleted one.
function remind(before, after) {
  const todo = readTodo();
  const { id, title } = after ?? before;
  const old = todo[id];
  const changes = new Set(old?.changes);
  if (!after) {
    if (old?.kind === 'add') delete todo[id]; // never reached the other catalogues
    else todo[id] = { kind: 'delete', title: old?.title ?? title, changes: [] };
  } else {
    if (before) {
      if (before.title !== after.title) changes.add('title');
      if (before.price_zar !== after.price_zar) changes.add('price');
      if (before.description !== after.description) changes.add('description');
      if (before.image_url !== after.image_url) changes.add('photo');
      if (before.in_stock !== after.in_stock) changes.has('stock') ? changes.delete('stock') : changes.add('stock');
    }
    if (!before || old?.kind === 'add') todo[id] = { kind: 'add', title, changes: [] };
    // Keep the title the other catalogues still show, so it can be found there.
    else if (changes.size) todo[id] = { kind: 'edit', title: old?.title ?? before.title, changes: [...changes] };
    else delete todo[id];
  }
  localStorage.setItem(TODO, JSON.stringify(todo));
}

function copyButton(label, text) {
  const button = el('button', { type: 'button', className: 'ghost', textContent: `Copy ${label}` });
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Could not copy';
    }
    setTimeout(() => (button.textContent = `Copy ${label}`), 2000);
  });
  return button;
}

function renderTodo() {
  const entries = Object.entries(readTodo());
  $('todo').hidden = entries.length === 0;
  $('todo-rows').replaceChildren(
    ...entries.map(([id, t]) => {
      const p = products.find((x) => x.id === id);
      const has = (c) => t.kind === 'add' || t.changes.includes(c);
      const steps = [];
      const copies = [];
      if (t.kind === 'delete' || !p) steps.push('Delete it.');
      else {
        if (t.kind === 'add') steps.push(`Add it at ${money(p.price_zar)}.`);
        if (t.kind === 'edit') {
          const edits = t.changes.filter((c) => c !== 'stock');
          if (edits.length) steps.push(`Change the ${edits.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`);
        }
        if (t.changes.includes('stock')) steps.push(p.in_stock ? 'Show it again: it is back in stock.' : 'Hide it: it is out of stock.');
        else if (t.kind === 'add' && !p.in_stock) steps.push('Keep it hidden: it is out of stock.');
        if (has('title')) copies.push(copyButton('title', p.title));
        if (has('price')) copies.push(copyButton('price', p.price_zar.toFixed(2)));
        if (has('description')) copies.push(copyButton('description', p.description));
        if (has('photo')) copies.push(el('a', { className: 'button', target: '_blank', rel: 'noopener', href: `https://raw.githubusercontent.com/${repo}/${BRANCH}/static${p.image_url}`, textContent: 'Open photo' }));
      }
      const done = el('button', { type: 'button', className: 'main', textContent: 'Done' });
      done.setAttribute('aria-label', `${t.title} done`);
      done.addEventListener('click', () => {
        const todo = readTodo();
        delete todo[id];
        localStorage.setItem(TODO, JSON.stringify(todo));
        renderTodo();
      });
      return el('li', {}, el('strong', { textContent: t.title }), el('p', { textContent: steps.join(' ') }), el('div', { className: 'buttons' }, ...copies, done));
    })
  );
}

/* ── Add and edit ─────────────────────────────────────────── */

const slugify = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '').replace(/\b\d+\s*k?g\b/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const nextId = (list) => `SKU-${String(Math.max(0, ...list.map((p) => Number(/^SKU-(\d+)$/.exec(p.id)?.[1] ?? 0))) + 1).padStart(6, '0')}`;

function openEditor(p) {
  editing = p;
  photo = null;
  slugTouched = !!p;
  const f = $('edit');
  f.reset();
  fail(f, '');
  $('edit-title').textContent = p ? `Edit ${p.title}` : 'Add a product';
  $('title').value = p?.title ?? '';
  $('slug').value = p?.slug ?? '';
  $('slug').readOnly = !!p;
  $('slug-hint').textContent = p ? 'Fixed, so existing links keep working.' : 'Filled in from the title. It cannot be changed later.';
  $('description').value = p?.description ?? '';
  $('price').value = p?.price_zar ?? '';
  $('category').value = p?.category ?? '';
  $('stock').checked = p?.in_stock ?? true;
  $('roast').value = p?.roast ?? '';
  $('notes').value = (p?.notes ?? []).join(', ');
  $('colour').value = p?.colour ?? '#6b3a1e';
  $('categories').replaceChildren(...[...new Set(products.map((x) => x.category))].map((value) => el('option', { value })));
  $('preview').replaceChildren(...(p ? [photoEl(p.image_url)] : []));
  $('delete').hidden = !p;
  show('edit');
  $('title').focus();
}

$('add').addEventListener('click', () => openEditor(null));
$('cancel').addEventListener('click', () => show('list'));
$('title').addEventListener('input', () => {
  if (!slugTouched) $('slug').value = slugify($('title').value);
});
$('slug').addEventListener('input', () => (slugTouched = true));

function square(bitmap, size) {
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const c = canvas.getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, size, size);
  c.imageSmoothingQuality = 'high';
  const side = Math.min(bitmap.width, bitmap.height);
  c.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  return canvas;
}
const jpeg = (canvas) => canvas.toDataURL('image/jpeg', 0.85);

$('photo').addEventListener('change', async () => {
  const file = $('photo').files[0];
  if (!file) return;
  fail($('edit'), '');
  try {
    const bitmap = await createImageBitmap(file);
    const full = jpeg(square(bitmap, 1200));
    photo = { full, thumb: jpeg(square(bitmap, 700)) };
    $('preview').replaceChildren(el('img', { src: full, alt: 'New photo', width: 200, height: 200 }));
    const [r, g, b] = square(bitmap, 1).getContext('2d').getImageData(0, 0, 1, 1).data;
    $('colour').value = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
  } catch {
    photo = null;
    $('photo').value = '';
    fail($('edit'), 'That photo could not be read. Use a JPG or PNG file.');
  }
});

onSubmit($('edit'), async () => {
  const slug = $('slug').value.trim();
  const imageUrl = photo ? `/images/products/${slug}-${Date.now()}.jpg` : editing?.image_url;
  const fields = {
    slug,
    title: $('title').value.trim(),
    description: $('description').value.trim().replace(/\r\n/g, '\n'),
    price_zar: Math.round(Number($('price').value) * 100) / 100,
    image_url: imageUrl,
    category: $('category').value.trim(),
    in_stock: $('stock').checked,
    roast: $('roast').value.trim(),
    notes: $('notes').value.split(',').map((n) => n.trim()).filter(Boolean),
    colour: $('colour').value,
  };
  const id = editing?.id;
  const errors = productErrors({ id: id ?? 'new', ...fields });
  if (!id && products.some((p) => p.slug === slug)) errors.push('Another product already uses this web address.');
  if (errors.length) throw new Error(errors.join(' '));

  const images = photo
    ? [
        { path: `static${imageUrl}`, content: photo.full.split(',')[1] },
        { path: `static${thumbOf(imageUrl)}`, content: photo.thumb.split(',')[1] },
      ]
    : [];
  let was = null;
  let savedId = id;
  await save(
    `${id ? 'Update' : 'Add'} ${fields.title}`,
    (list) => {
      if (!id) {
        savedId = nextId(list);
        return [...list, { id: savedId, ...fields }];
      }
      const i = list.findIndex((p) => p.id === id);
      if (i < 0) throw new Error('This product was deleted somewhere else. Reload the page.');
      was = list[i];
      list[i] = { ...list[i], ...fields };
      return list;
    },
    images
  );
  remind(was, products.find((p) => p.id === savedId));
  renderList();
  show('list');
});

$('delete').addEventListener('click', async () => {
  const { id, title } = editing;
  if (!confirm(`Delete ${title} from the website? To hide it for a while, mark it out of stock instead.`)) return;
  $('delete').disabled = true;
  try {
    await save(`Delete ${title}`, (list) => list.filter((p) => p.id !== id));
    remind(editing, null);
    renderList();
    show('list');
  } catch (e) {
    fail($('edit'), e.message);
  }
  $('delete').disabled = false;
});

if (window.top !== window.self) document.body.replaceChildren(); // never run inside another page
else show(localStorage.getItem(STORE) ? 'login' : 'setup');
