import * as api from './api.js';

const state = {
  search: '',
  role: '',
  status: '',
  sort: 'name',
  order: 'asc',
  page: 1,
  pageSize: 10,
  total: 0,
};

let editingId = null;
let requestSeq = 0;

const $ = (id) => document.getElementById(id);
const els = {
  summary: $('summary'),
  error: $('error'),
  body: $('users-body'),
  empty: $('empty'),
  search: $('search'),
  role: $('filter-role'),
  status: $('filter-status'),
  pageSize: $('page-size'),
  prev: $('prev-page'),
  next: $('next-page'),
  pageInfo: $('page-info'),
  dialog: $('user-dialog'),
  form: $('user-form'),
  dialogTitle: $('dialog-title'),
  formError: $('form-error'),
  save: $('save-user'),
};

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

function showError(el, message) {
  el.textContent = message;
  el.hidden = !message;
}

function cell(text, className) {
  const td = document.createElement('td');
  if (className) {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    td.append(span);
  } else {
    td.textContent = text;
  }
  return td;
}

function button(label, className, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  btn.textContent = label;
  btn.addEventListener('click', onClick);
  return btn;
}

function renderRows(users) {
  els.body.replaceChildren(
    ...users.map((user) => {
      const tr = document.createElement('tr');
      const actions = document.createElement('td');
      const wrap = document.createElement('div');
      wrap.className = 'row-actions';
      const edit = button('Edit', 'btn btn-small', () => openDialog(user));
      edit.setAttribute('aria-label', `Edit ${user.name}`);
      const del = button('Delete', 'btn btn-small btn-danger', () => removeUser(user));
      del.setAttribute('aria-label', `Delete ${user.name}`);
      wrap.append(edit, del);
      actions.append(wrap);

      tr.append(
        cell(user.name),
        cell(user.email),
        cell(user.role, 'badge'),
        cell(user.status, `badge badge-${user.status}`),
        cell(dateFormat.format(new Date(user.createdAt))),
        actions,
      );
      return tr;
    }),
  );
}

function renderSortHeaders() {
  document.querySelectorAll('.sort').forEach((btn) => {
    const th = btn.closest('th');
    if (btn.dataset.sort === state.sort) {
      th.setAttribute('aria-sort', state.order === 'asc' ? 'ascending' : 'descending');
    } else {
      th.removeAttribute('aria-sort');
    }
  });
}

function renderPager() {
  const pages = Math.max(1, Math.ceil(state.total / state.pageSize));
  els.pageInfo.textContent = `Page ${state.page} of ${pages}`;
  els.prev.disabled = state.page <= 1;
  els.next.disabled = state.page >= pages;

  const from = state.total === 0 ? 0 : (state.page - 1) * state.pageSize + 1;
  const to = Math.min(state.page * state.pageSize, state.total);
  els.summary.textContent = state.total === 0 ? 'No users' : `Showing ${from}–${to} of ${state.total} users`;
}

async function load() {
  const seq = ++requestSeq;
  try {
    const result = await api.listUsers({
      search: state.search,
      role: state.role,
      status: state.status,
      sort: state.sort,
      order: state.order,
      page: state.page,
      pageSize: state.pageSize,
    });
    if (seq !== requestSeq) return; // a newer request has started; drop this response

    state.total = result.total;
    // If the current page became empty (e.g. after a delete), step back a page.
    if (result.data.length === 0 && state.total > 0 && state.page > 1) {
      state.page = Math.ceil(state.total / state.pageSize);
      return load();
    }

    showError(els.error, '');
    renderRows(result.data);
    els.empty.hidden = result.data.length > 0;
    renderSortHeaders();
    renderPager();
  } catch (err) {
    if (seq !== requestSeq) return;
    showError(els.error, `Could not load users: ${err.message}`);
  }
}

function resetToFirstPage() {
  state.page = 1;
  load();
}

// ----- add / edit dialog -----

function clearFieldErrors() {
  els.form.querySelectorAll('[data-error-for]').forEach((el) => { el.textContent = ''; });
  showError(els.formError, '');
}

function openDialog(user = null) {
  editingId = user ? user.id : null;
  els.dialogTitle.textContent = user ? 'Edit user' : 'Add user';
  els.form.reset();
  clearFieldErrors();
  if (user) {
    els.form.elements.name.value = user.name;
    els.form.elements.email.value = user.email;
    els.form.elements.role.value = user.role;
    els.form.elements.status.value = user.status;
  }
  els.dialog.showModal();
  els.form.elements.name.focus();
}

async function saveUser(event) {
  event.preventDefault();
  clearFieldErrors();
  const data = Object.fromEntries(new FormData(els.form));

  els.save.disabled = true;
  try {
    if (editingId) await api.updateUser(editingId, data);
    else await api.createUser(data);
    els.dialog.close();
    await load();
  } catch (err) {
    if (Array.isArray(err.details)) {
      for (const { field, message } of err.details) {
        const target = els.form.querySelector(`[data-error-for="${field}"]`);
        if (target) target.textContent = `${field[0].toUpperCase()}${field.slice(1)} ${message}.`;
      }
    } else {
      showError(els.formError, err.message);
    }
  } finally {
    els.save.disabled = false;
  }
}

async function removeUser(user) {
  if (!window.confirm(`Delete ${user.name}? This cannot be undone.`)) return;
  try {
    await api.deleteUser(user.id);
    await load();
  } catch (err) {
    showError(els.error, `Could not delete ${user.name}: ${err.message}`);
  }
}

// ----- wiring -----

let searchTimer;
els.search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = els.search.value.trim();
    resetToFirstPage();
  }, 250);
});

els.role.addEventListener('change', () => { state.role = els.role.value; resetToFirstPage(); });
els.status.addEventListener('change', () => { state.status = els.status.value; resetToFirstPage(); });
els.pageSize.addEventListener('change', () => { state.pageSize = Number(els.pageSize.value); resetToFirstPage(); });

document.querySelectorAll('.sort').forEach((btn) => {
  btn.addEventListener('click', () => {
    const field = btn.dataset.sort;
    state.order = state.sort === field && state.order === 'asc' ? 'desc' : 'asc';
    state.sort = field;
    resetToFirstPage();
  });
});

els.prev.addEventListener('click', () => { state.page -= 1; load(); });
els.next.addEventListener('click', () => { state.page += 1; load(); });

$('add-user').addEventListener('click', () => openDialog());
$('cancel-dialog').addEventListener('click', () => els.dialog.close());
els.form.addEventListener('submit', saveUser);

load();
