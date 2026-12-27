/* KinkXKnow 分享码编解码：KXX1:<base64url(deflate(JSON))>
 * 纯本地处理，不联网；pako 来自 vendor/pako.min.js（MIT）。
 */
(function (root) {
  'use strict';

  var pako = root.pako || (typeof require === 'function' ? require('../vendor/pako.min.js') : null);
  var PREFIX = 'KXX1:';
  var MAX_CODE_LENGTH = 200000;

  function b64encode(bin) {
    var s;
    if (typeof root.btoa === 'function') s = root.btoa(bin);
    else s = Buffer.from(bin, 'binary').toString('base64');
    return s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64decode(str) {
    var s = str.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    if (typeof root.atob === 'function') return root.atob(s);
    return Buffer.from(s, 'base64').toString('binary');
  }

  function encode(payload) {
    if (!pako) throw new Error('PAKO_MISSING');
    var json = JSON.stringify(payload);
    var packed = pako.deflate(json, { to: 'string' });
    return PREFIX + b64encode(packed);
  }

  function extractCode(input) {
    if (typeof input !== 'string') return '';
    var s = input.trim();
    var i = s.indexOf(PREFIX);
    if (i < 0) return '';
    s = s.slice(i);
    var j = s.search(/[\s&"']/);
    if (j > 0) s = s.slice(0, j);
    try { s = decodeURIComponent(s); } catch (e) { /* keep as-is */ }
    var k = s.indexOf(PREFIX);
    return s.slice(k);
  }

  function decode(input) {
    if (!pako) throw new Error('PAKO_MISSING');
    var code = extractCode(input);
    if (!code) throw new Error('CODE_FORMAT');
    if (code.length > MAX_CODE_LENGTH) throw new Error('CODE_TOO_LONG');
    var body = code.slice(PREFIX.length);
    if (!/^[A-Za-z0-9\-_]+$/.test(body)) throw new Error('CODE_FORMAT');
    var bin;
    try { bin = b64decode(body); } catch (e) { throw new Error('CODE_FORMAT'); }
    var json;
    try { json = pako.inflate(bin, { to: 'string' }); } catch (e) { throw new Error('CODE_FORMAT'); }
    var obj;
    try { obj = JSON.parse(json); } catch (e) { throw new Error('CODE_FORMAT'); }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('CODE_FORMAT');
    return obj;
  }

  root.KXXCodec = {
    PREFIX: PREFIX,
    encode: encode,
    decode: decode,
    extractCode: extractCode
  };
})(typeof window !== 'undefined' ? window : globalThis);