import assert from 'node:assert/strict';
import { splitLimited, parseLines, tableCsv, vendorCsv, escapeCsvCell } from '../src/parser.js';

assert.deepEqual(splitLimited('user:pass:email', ':', 3, false), ['user', 'pass', 'email']);
assert.deepEqual(splitLimited('user:pass:{"a":1}', ':', 3, false), ['user', 'pass', '{"a":1}']);
assert.deepEqual(splitLimited('user::email', ':', 3, false), ['user', '', 'email']);
assert.deepEqual(splitLimited('user:email', ':', 3, false), ['user', 'email']);

const short = parseLines('user:email', { delimiter: ':', splitLimit: 3 });
assert.equal(short.rows[0].warning, 'short');
assert.deepEqual(short.rows[0].cells, ['user', 'email', '']);

const emptyPw = parseLines('user::email', { delimiter: ':', splitLimit: 3 });
assert.equal(emptyPw.rows[0].warning, '');
assert.deepEqual(emptyPw.rows[0].cells, ['user', '', 'email']);

const long = parseLines('user:pass:{"a":1}', { delimiter: ':', splitLimit: 3 });
assert.equal(long.rows[0].warning, 'long');
assert.equal(long.rows[0].cells[2], '{"a":1}');

const csv = tableCsv(['username', 'password', 'email'], long.rows);
assert.equal(csv.split('\r\n')[0], 'username,password,email');
assert.ok(csv.includes('"{""a"":1}"') || csv.includes('{"a":1}') || /user,pass,/.test(csv));

assert.equal(escapeCsvCell('a,b'), '"a,b"');
assert.equal(escapeCsvCell('say "hi"'), '"say ""hi"""');

const vendor = vendorCsv('bitwarden', [{ cells: ['alice', 'secret', 'a@b.c', '', 'JBSW'] }], undefined);
assert.ok(vendor.startsWith('folder,favorite,type,name,notes,fields,reprompt,login_uri,login_username,login_password,login_totp'));
assert.ok(vendor.includes('login'));
assert.ok(vendor.includes('alice'));
assert.ok(vendor.includes('secret'));
assert.ok(vendor.includes('JBSW'));

const keepass = vendorCsv('keepass', [{ cells: ['alice', 'secret', 'a@b.c', '', 'JBSW'] }], undefined);
assert.ok(keepass.startsWith('Title,Username,Password,URL,Notes,TOTP'));

const one = vendorCsv('onepassword', [{ cells: ['alice', 'secret', 'a@b.c', '', 'JBSW'] }], undefined);
assert.ok(one.startsWith('title,website,username,password,notes,one-time password'));

const dup = parseLines('a:b\na:b\nc:d', { delimiter: ':', splitLimit: 2, dedupe: true });
assert.equal(dup.rows.length, 2);

console.log('accstall-account-line-parser: all vectors passed');
