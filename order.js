/* ============================================================
   Elite Cafe — طبقة الطلب
   كارت + زرار إضافة على كل صنف + توصيل/استلام + إرسال الطلب على واتساب
   الرقم بيتقرأ من menu.js (phone) — غيّره من هناك لو اتغير.
   ============================================================ */
(function () {
  'use strict';
  var M = window.MENU || {};
  var rawPhone = String(M.phone || '01007039080').replace(/\D/g, '');
  var WA = rawPhone.replace(/^0+/, '20');
  var KEY = 'elite_order_v1';

  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { cart = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }

  var items = {}, seq = [];

  /* ---------- styles ---------- */
  var css = [
    '.oc{display:flex;align-items:center;gap:3px;margin-inline-start:7px;flex:0 0 auto}',
    '.oc button{width:29px;height:29px;border-radius:50%;padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font:700 17px/1 Cairo,sans-serif;border:1px solid var(--gold);background:#fffdf6;color:var(--g)}',
    '.oc .ocp{background:var(--g);border-color:var(--g);color:#f4e8c8}',
    '.oc .ocq{display:none;min-width:19px;justify-content:center;font:700 13px Cairo,sans-serif;color:var(--g2)}',
    '.oc .ocm{display:none}',
    '.oc[data-q]:not([data-q="0"]) .ocm,.oc[data-q]:not([data-q="0"]) .ocq{display:inline-flex}',
    'body.ordbar-on{padding-bottom:88px}',
    '#ordbar{position:fixed;inset-inline:0;bottom:0;z-index:40;padding:10px 12px 12px;pointer-events:none}',
    '#ordbar .in{pointer-events:auto;max-width:696px;margin:0 auto;display:flex;align-items:center;gap:10px;background:linear-gradient(165deg,var(--g),var(--g2));color:#f6efdd;border:1px solid var(--gold);border-radius:16px;padding:10px 12px;box-shadow:0 12px 28px rgba(12,36,29,.32)}',
    '#ordbar .cnt{flex:1;min-width:0;font-size:12.5px;line-height:1.45}',
    '#ordbar .cnt b{font-size:14px}',
    '#ordbar .cnt em{font-style:normal;display:block;color:#a9c3b7;font-size:10.5px}',
    '#ordbar .go{border:0;border-radius:999px;background:var(--gold);color:#241c00;font:800 13.5px Cairo,sans-serif;padding:10px 16px;cursor:pointer;white-space:nowrap}',
    '#ordbar[hidden]{display:none}',
    '#ordsheet{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center}',
    '#ordsheet[hidden]{display:none}',
    '#ordsheet .back{position:absolute;inset:0;background:rgba(10,26,21,.55)}',
    '#ordsheet .panel{position:relative;width:100%;max-width:520px;max-height:92vh;display:flex;flex-direction:column;background:var(--card);border-radius:20px 20px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.3)}',
    '#ordsheet .head{display:flex;align-items:center;gap:10px;padding:14px 16px 10px;border-bottom:1px solid var(--line)}',
    '#ordsheet .head h3{margin:0;font-size:16px;color:var(--g)}',
    '#ordsheet .head .x{margin-inline-start:auto;border:1px solid var(--line);background:#fffdf7;color:var(--g);width:32px;height:32px;border-radius:50%;font:700 18px/1 Cairo,sans-serif;cursor:pointer}',
    '#ordsheet .body{overflow:auto;padding:6px 16px 4px}',
    '#ordsheet .li{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid #f4efe2;font-size:13px}',
    '#ordsheet .li .nm2{flex:1;min-width:0}',
    '#ordsheet .li .nm2 b{font-weight:600;display:block;line-height:1.45}',
    '#ordsheet .li .nm2 span{font-size:10.5px;color:var(--mut);direction:ltr;unicode-bidi:isolate;display:block;text-align:start}',
    '#ordsheet .li .lp{font-weight:800;color:var(--g2);white-space:nowrap;font-size:13px}',
    '#ordsheet .li .sq{display:flex;align-items:center;gap:4px;flex:0 0 auto}',
    '#ordsheet .li .sq button{width:26px;height:26px;border-radius:50%;border:1px solid var(--line);background:#fffdf7;color:var(--g);font:700 15px/1 Cairo,sans-serif;padding:0;cursor:pointer}',
    '#ordsheet .li .sq b{min-width:16px;text-align:center;font-size:13px;color:var(--g2)}',
    '#ordsheet .empty2{padding:22px 0;text-align:center;color:var(--mut);font-size:13px}',
    '#ordsheet .tp{display:flex;gap:8px;margin:14px 0 4px}',
    '#ordsheet .tp label{flex:1;position:relative;cursor:pointer}',
    '#ordsheet .tp input{position:absolute;opacity:0;width:0;height:0}',
    '#ordsheet .tp span{display:block;text-align:center;border:1px solid var(--line);background:#fffdf7;border-radius:12px;padding:10px 6px;font-size:13px;font-weight:600;color:#41564b}',
    '#ordsheet .tp input:checked + span{background:var(--g);border-color:var(--g);color:#f4e8c8}',
    '#ordsheet .f{display:block;margin:10px 0 0;font-size:11.5px;font-weight:600;color:#41564b}',
    '#ordsheet .f input{display:block;width:100%;margin-top:5px;border:1px solid var(--line);background:#fffdf7;border-radius:12px;padding:10px 12px;font:inherit;font-size:16px;color:var(--ink);outline:none}',
    '#ordsheet .tot{display:flex;align-items:baseline;justify-content:space-between;margin:14px 0 0;padding-top:12px;border-top:1px dashed #e2d8bf;font-size:14px;font-weight:800;color:var(--g)}',
    '#ordsheet .tot b{font-size:18px;color:var(--g2)}',
    '#ordsheet .hint{margin:4px 0 0;font-size:10.5px;color:var(--mut)}',
    '#ordsheet .err{margin:8px 0 0;font-size:12px;font-weight:600;color:#b3241f}',
    '#ordsheet .err[hidden]{display:none}',
    '#ordsheet .foot{padding:10px 16px 16px;border-top:1px solid var(--line);background:#fffdf6}',
    '#ordsheet .send{width:100%;border:0;border-radius:14px;background:#25d366;color:#0b2e1c;font:800 15px Cairo,sans-serif;padding:14px;cursor:pointer}',
    '#ordsheet .send:disabled{opacity:.55;cursor:default}',
    '#ordsheet .small{margin:7px 0 0;text-align:center;font-size:10.5px;color:var(--mut)}',
    'footer .call.wa{background:#25d366;color:#082b19;margin-inline-start:8px}',
    '@media(min-width:560px){#ordsheet{align-items:center}#ordsheet .panel{border-radius:20px;max-height:86vh}}'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- add buttons on every item ---------- */
  var cards = document.querySelectorAll('#menu .card');
  (M.sections || []).forEach(function (sec, si) {
    var card = cards[si];
    if (!card) return;
    var rows = card.querySelectorAll('.row'), k = 0;
    sec.items.forEach(function (it) {
      if (!it || it[0] === '#') return;
      var row = rows[k], idx = k;
      k++;
      var price = parseFloat(it[2]);
      if (!row || !isFinite(price)) return;
      var key = si + ':' + idx;
      items[key] = { n: it[0], en: it[1] || '', p: price, s: sec.t };
      seq.push(key);
      var d = document.createElement('div');
      d.className = 'oc';
      d.setAttribute('data-k', key);
      d.setAttribute('data-q', '0');
      d.innerHTML = '<button type="button" class="ocm" data-a="-" aria-label="قلل ' + it[0] + '">\u2212</button>' +
        '<span class="ocq">0</span>' +
        '<button type="button" class="ocp" data-a="+" aria-label="أضف ' + it[0] + '">+</button>';
      row.appendChild(d);
    });
  });

  /* ---------- state ---------- */
  function qty(k) { return cart[k] || 0; }
  function count() { var c = 0, k; for (k in cart) c += cart[k]; return c; }
  function total() { var t = 0, k; for (k in cart) if (items[k]) t += cart[k] * items[k].p; return t; }
  function add(k, d) {
    if (!items[k]) return;
    var q = qty(k) + d;
    if (q > 99) q = 99;
    if (q <= 0) delete cart[k]; else cart[k] = q;
    save(); paint(k); bar();
    if (sheet && !sheet.hidden) list();
  }
  function paint(k) {
    var el = document.querySelector('.oc[data-k="' + k + '"]');
    if (!el) return;
    el.setAttribute('data-q', String(qty(k)));
    el.querySelector('.ocq').textContent = qty(k);
  }
  function paintAll() { for (var k in items) paint(k); }

  document.getElementById('menu').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.oc button') : null;
    if (!b) return;
    var k = b.parentNode.getAttribute('data-k');
    add(k, b.getAttribute('data-a') === '+' ? 1 : -1);
  });

  /* ---------- bar ---------- */
  var barEl = document.createElement('div');
  barEl.id = 'ordbar';
  barEl.hidden = true;
  barEl.innerHTML = '<div class="in"><div class="cnt"><b class="n">0</b> صنف · <b class="t">0</b> جنيه<em>طلبك بيتجمع هنا</em></div>' +
    '<button type="button" class="go" id="ordgo">أكمل الطلب</button></div>';
  document.body.appendChild(barEl);

  function bar() {
    var c = count();
    barEl.hidden = !c;
    document.body.classList.toggle('ordbar-on', !!c);
    barEl.querySelector('.n').textContent = c;
    barEl.querySelector('.t').textContent = total();
    if (send) send.disabled = !c;
  }

  /* ---------- sheet ---------- */
  var sheet = document.createElement('div');
  sheet.id = 'ordsheet';
  sheet.hidden = true;
  sheet.innerHTML =
    '<div class="back" data-close></div>' +
    '<div class="panel" role="dialog" aria-modal="true" aria-label="طلبك">' +
      '<div class="head"><h3>طلبك</h3><button type="button" class="x" data-close aria-label="قفل">\u00d7</button></div>' +
      '<div class="body">' +
        '<div class="lst"></div>' +
        '<div class="tp" role="radiogroup" aria-label="نوع الطلب">' +
          '<label><input type="radio" name="ordtype" value="توصيل" checked><span>توصيل</span></label>' +
          '<label><input type="radio" name="ordtype" value="استلام من الفرع"><span>استلام من الفرع</span></label>' +
        '</div>' +
        '<label class="f">الاسم<input id="ordname" type="text" placeholder="الاسم (اختياري)" autocomplete="name" enterkeyhint="next"></label>' +
        '<label class="f" id="ordaddrwrap">العنوان بالتفصيل<input id="ordaddr" type="text" placeholder="العنوان بالتفصيل" autocomplete="street-address"></label>' +
        '<label class="f">ملاحظات<input id="ordnote" type="text" placeholder="ملاحظات على الطلب (اختياري)"></label>' +
        '<div class="tot"><span>الإجمالي</span><b class="tt">0 جنيه</b></div>' +
        '<p class="hint" id="ordhint">بدون رسوم التوصيل</p>' +
        '<p class="err" id="orderr" hidden></p>' +
      '</div>' +
      '<div class="foot"><button type="button" class="send" id="ordsend">ابعت الطلب على واتساب</button>' +
      '<p class="small">هيفتح واتساب برسالة الطلب جاهزة — ابعت بس</p></div>' +
    '</div>';
  document.body.appendChild(sheet);

  var send = sheet.querySelector('#ordsend');
  var addrWrap = sheet.querySelector('#ordaddrwrap');
  var errEl = sheet.querySelector('#orderr');

  function list() {
    var box = sheet.querySelector('.lst'), h = '';
    seq.forEach(function (k) {
      var q = qty(k);
      if (!q) return;
      var it = items[k];
      h += '<div class="li"><div class="nm2"><b>' + it.n + '</b><span>' + it.en + '</span></div>' +
        '<div class="sq" data-k="' + k + '"><button type="button" data-a="-" aria-label="قلل ' + it.n + '">\u2212</button>' +
        '<b>' + q + '</b><button type="button" data-a="+" aria-label="زود ' + it.n + '">+</button></div>' +
        '<div class="lp">' + (q * it.p) + ' جنيه</div></div>';
    });
    box.innerHTML = h || '<p class="empty2">السلة فاضية — اختار من المنيو الأول.</p>';
    sheet.querySelector('.tt').textContent = total() + ' جنيه';
    if (send) send.disabled = !count();
  }

  function type() {
    var r = sheet.querySelector('input[name="ordtype"]:checked');
    return r ? r.value : 'توصيل';
  }
  function syncType() {
    var d = type() === 'توصيل';
    addrWrap.style.display = d ? '' : 'none';
    var hint = sheet.querySelector('#ordhint');
    hint.textContent = 'بدون رسوم التوصيل';
    hint.style.display = d ? '' : 'none';
    errEl.hidden = true;
  }
  sheet.addEventListener('change', function (e) {
    if (e.target.name === 'ordtype') syncType();
  });

  function open() {
    sheet.hidden = false;
    barEl.hidden = true;
    document.body.style.overflow = 'hidden';
    list(); syncType();
    setTimeout(function () { var i = sheet.querySelector('#ordname'); if (i) i.focus(); }, 120);
  }
  function close() {
    sheet.hidden = true;
    document.body.style.overflow = '';
    bar();
  }
  sheet.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close')) { close(); return; }
    var b = e.target.closest ? e.target.closest('.sq button') : null;
    if (b) add(b.parentNode.getAttribute('data-k'), b.getAttribute('data-a') === '+' ? 1 : -1);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) close();
  });
  document.getElementById('ordgo').addEventListener('click', open);

  /* ---------- whatsapp ---------- */
  function msg() {
    var t = type();
    var name = sheet.querySelector('#ordname').value.trim();
    var addr = sheet.querySelector('#ordaddr').value.trim();
    var note = sheet.querySelector('#ordnote').value.trim();
    var L = ['طلب جديد من منيو ' + (M.brand || 'Elite Cafe'), ''];
    if (name) L.push('الاسم: ' + name);
    L.push('نوع الطلب: ' + t);
    if (t === 'توصيل' && addr) L.push('العنوان: ' + addr);
    L.push('', 'الأصناف:');
    var i = 0;
    seq.forEach(function (k) {
      var q = qty(k); if (!q) return;
      i++;
      L.push(i + '- ' + items[k].n + ' × ' + q + ' = ' + (q * items[k].p) + ' جنيه');
    });
    L.push('', 'الإجمالي: ' + total() + ' جنيه');
    if (t === 'توصيل') L.push('(بدون رسوم التوصيل)');
    if (note) L.push('', 'ملاحظات: ' + note);
    return L.join('\n');
  }

  function sendOrder() {
    if (!count()) return;
    if (type() === 'توصيل' && !sheet.querySelector('#ordaddr').value.trim()) {
      errEl.textContent = 'من فضلك اكتب العنوان للتوصيل';
      errEl.hidden = false;
      sheet.querySelector('#ordaddr').focus();
      return;
    }
    errEl.hidden = true;
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg());
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    document.body.appendChild(a); a.click(); a.remove();
  }
  send.addEventListener('click', sendOrder);

  /* ---------- footer whatsapp link ---------- */
  var call = document.getElementById('call');
  if (call) {
    var wa = document.createElement('a');
    wa.className = 'call wa';
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('مرحبًا ' + (M.brand || 'Elite Cafe') + '! عايز أطلب من المنيو.');
    wa.target = '_blank';
    wa.rel = 'noopener noreferrer';
    wa.textContent = 'اطلب على واتساب · ' + rawPhone;
    call.parentNode.insertBefore(wa, call.nextSibling);
  }

  /* hook for checks */
  window.__eliteOrder = { msg: msg, total: total, count: count };

  paintAll();
  bar();
})();
