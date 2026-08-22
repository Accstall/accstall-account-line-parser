const MAX_BYTES = 2 * 1024 * 1024;
const MAX_LINES = 50000;
const COLUMN_NAMES = ['username', 'password', 'email', 'email_password', 'totp', 'cookies'];
const VENDOR_HEADERS = {
  table: [],
  bitwarden: ['folder', 'favorite', 'type', 'name', 'notes', 'fields', 'reprompt', 'login_uri', 'login_username', 'login_password', 'login_totp'],
  keepass: ['Title', 'Username', 'Password', 'URL', 'Notes', 'TOTP'],
  onepassword: ['title', 'website', 'username', 'password', 'notes', 'one-time password'],
};

export function splitLines(raw) {
  return raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
}

export function splitLimited(line, delimiter, limit, trimEdges) {
  if (limit < 1) return [trimEdges ? line.trim() : line];
  const cells = [];
  let rest = line;
  for (let i = 0; i < limit - 1; i++) {
    const at = rest.indexOf(delimiter);
    if (at === -1) {
      cells.push(trimEdges ? rest.trim() : rest);
      return cells;
    }
    const piece = rest.slice(0, at);
    cells.push(trimEdges ? piece.trim() : piece);
    rest = rest.slice(at + delimiter.length);
  }
  cells.push(trimEdges ? rest.trim() : rest);
  return cells;
}

export function escapeCsvCell(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

export function columnNames(limit) {
  const n = Math.max(1, Number(limit) || 5);
  const names = [];
  for (let i = 0; i < n; i++) names.push(COLUMN_NAMES[i] || 'col' + (i + 1));
  return names;
}

export function parseLines(raw, options) {
  const opts = options || {};
  const delimiter = opts.delimiter || ':';
  const limit = Math.max(1, Number(opts.splitLimit) || 5);
  const trimEdges = !!opts.trimEdges;
  const dedupe = !!opts.dedupe;
  const sortRows = !!opts.sortRows;

  if (!raw) return { rows: [], tooLarge: false };
  if (typeof Blob !== 'undefined' && new Blob([raw]).size > MAX_BYTES) {
    return { rows: [], tooLarge: true };
  }
  if (typeof Blob === 'undefined' && new TextEncoder().encode(raw).length > MAX_BYTES) {
    return { rows: [], tooLarge: true };
  }

  const lines = splitLines(raw);
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
  if (lines.length > MAX_LINES) return { rows: [], tooLarge: true };

  const seen = new Set();
  const rows = [];
  lines.forEach((line, index) => {
    if (dedupe) {
      if (seen.has(line)) return;
      seen.add(line);
    }
    const cells = splitLimited(line, delimiter, limit, trimEdges);
    let warning = '';
    if (cells.length < limit) {
      warning = 'short';
      while (cells.length < limit) cells.push('');
    } else if (delimiter && cells[cells.length - 1].indexOf(delimiter) !== -1) {
      warning = 'long';
    }
    rows.push({ index: index + 1, cells, warning });
  });

  if (sortRows) {
    rows.sort((a, b) => String(a.cells[0] || '').localeCompare(String(b.cells[0] || '')));
  }

  return { rows, tooLarge: false };
}

export function tableCsv(columns, rows) {
  const header = columns.join(',');
  const body = rows.map((row) => row.cells.map(escapeCsvCell).join(','));
  return [header].concat(body).join('\r\n');
}

export function tableJson(columns, rows) {
  return JSON.stringify(rows.map((row) => {
    const obj = {};
    columns.forEach((name, i) => {
      obj[name] = String(row.cells[i] ?? '');
    });
    return obj;
  }), null, 2);
}

export function vendorCsv(target, rows, mapping) {
  const headers = VENDOR_HEADERS[target] || [];
  if (headers.length === 0) return tableCsv(columnNames(rows[0] ? rows[0].cells.length : 5), rows);
  const map = mapping || { username: 0, password: 1, email: 2, totp: 4, name: 0, url: -1, notes: 2 };
  const mapped = (row, key) => {
    const i = Number(map[key]);
    if (!Number.isInteger(i) || i < 0) return '';
    return row.cells[i] ?? '';
  };
  const lines = [headers.map(escapeCsvCell).join(',')];
  rows.forEach((row) => {
    const cells = headers.map((header) => {
      const name = header.toLowerCase();
      if (name === 'type') return 'login';
      if (name === 'favorite' || name === 'reprompt' || name === 'folder' || name === 'fields') return '';
      if (name.includes('username')) return escapeCsvCell(mapped(row, 'username'));
      if (name.includes('password')) return escapeCsvCell(mapped(row, 'password'));
      if (name.includes('totp') || name.includes('one-time')) return escapeCsvCell(mapped(row, 'totp'));
      if (name === 'name' || name === 'title') return escapeCsvCell(mapped(row, 'name') || mapped(row, 'username'));
      if (name.includes('uri') || name === 'url' || name === 'website') return escapeCsvCell(mapped(row, 'url'));
      if (name === 'notes') return escapeCsvCell(mapped(row, 'notes'));
      return '';
    });
    lines.push(cells.join(','));
  });
  return lines.join('\r\n');
}

function downloadBlob(content, filename, type, bom) {
  const blob = new Blob([bom ? '\uFEFF' + content : content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function copyText(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return Promise.reject();
}

export function createLineParser() {
  return {
    raw: '',
    delimiterChoice: ':',
    customDelimiter: '',
    splitLimit: 5,
    trimEdges: false,
    dedupe: false,
    sortRows: false,
    tooLarge: false,
    copied: '',
    copyTimer: null,
    exportTarget: 'table',
    includeBom: false,
    mapping: { username: 0, password: 1, email: 2, totp: 4, name: 0, url: -1, notes: 2 },

    get delimiter() {
      if (this.delimiterChoice === 'tab') return '\t';
      if (this.delimiterChoice === 'custom') return this.customDelimiter || ':';
      return this.delimiterChoice;
    },

    get columns() {
      return columnNames(this.splitLimit);
    },

    get rows() {
      const parsed = parseLines(this.raw, {
        delimiter: this.delimiter,
        splitLimit: this.splitLimit,
        trimEdges: this.trimEdges,
        dedupe: this.dedupe,
        sortRows: this.sortRows,
      });
      this.tooLarge = parsed.tooLarge;
      return parsed.rows;
    },

    tableCsv() {
      return tableCsv(this.columns, this.rows);
    },

    vendorCsv() {
      return vendorCsv(this.exportTarget, this.rows, this.mapping);
    },

    tableJson() {
      return tableJson(this.columns, this.rows);
    },

    downloadCsv() {
      const csv = this.exportTarget === 'table' ? this.tableCsv() : this.vendorCsv();
      downloadBlob(csv, 'accstall-accounts.csv', 'text/csv;charset=utf-8', this.includeBom);
    },

    downloadJson() {
      downloadBlob(this.tableJson(), 'accstall-accounts.json', 'application/json;charset=utf-8', false);
    },

    copyColumn(index) {
      const text = this.rows.map((row) => row.cells[index] ?? '').join('\n');
      copyText(text).then((function ok() {
        this.flagCopied('col-' + index);
      }).bind(this)).catch(() => {});
    },

    flagCopied(kind) {
      this.copied = kind;
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout((function clearCopied() {
        this.copied = '';
      }).bind(this), 1800);
    },
  };
}
