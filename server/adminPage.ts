export function getAdminHtml(): string {
  return `<!DOCTYPE html>
<html lang="mn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mochi Admin — Чат ба Сургалт</title>
  <style>
    :root {
      --bg: #0f1117;
      --card: #181b24;
      --card-2: #202432;
      --border: #2c3142;
      --text: #eef1f7;
      --muted: #98a2b3;
      --accent: #6c8cff;
      --accent-hover: #839eff;
      --danger: #f06a6a;
      --ok: #38c172;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .wrap { max-width: 980px; margin: 0 auto; padding: 20px 16px 60px; }
    header {
      display: flex; flex-wrap: wrap; gap: 12px;
      align-items: center; justify-content: space-between;
      margin-bottom: 18px;
    }
    h1 { font-size: 1.35rem; margin: 0; }
    .sub { color: var(--muted); font-size: 0.9rem; margin: 2px 0 0; }
    .card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: 14px; padding: 16px; margin-bottom: 16px;
    }
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    input, textarea {
      width: 100%; background: var(--card-2); color: var(--text);
      border: 1px solid var(--border); border-radius: 10px;
      padding: 10px 12px; font-size: 0.95rem; font-family: inherit;
    }
    textarea { min-height: 76px; resize: vertical; }
    button {
      background: var(--accent); color: #fff; border: none;
      border-radius: 10px; padding: 9px 14px; font-size: 0.9rem;
      font-weight: 600; cursor: pointer;
    }
    button:hover { background: var(--accent-hover); }
    button.ghost { background: var(--card-2); color: var(--text); border: 1px solid var(--border); }
    button.danger { background: transparent; color: var(--danger); border: 1px solid #4d2929; }
    button.small { padding: 6px 10px; font-size: 0.82rem; }
    .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
    .tab { background: var(--card); color: var(--muted); border: 1px solid var(--border); }
    .tab.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 16px; }
    .stat { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; }
    .stat .num { font-size: 1.5rem; font-weight: 700; }
    .stat .lbl { color: var(--muted); font-size: 0.82rem; }
    .log-item, .ex-item {
      background: var(--card-2); border: 1px solid var(--border);
      border-radius: 12px; padding: 12px; margin-bottom: 10px;
    }
    .meta { color: var(--muted); font-size: 0.8rem; margin-bottom: 6px; display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .msg-user { background: #26314f; padding: 8px 10px; border-radius: 8px; margin-bottom: 6px; white-space: pre-wrap; }
    .msg-bot { background: #1c222e; padding: 8px 10px; border-radius: 8px; white-space: pre-wrap; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .chip {
      background: var(--card-2); border: 1px solid var(--border);
      border-radius: 999px; padding: 6px 12px; display: inline-flex;
      align-items: center; gap: 8px; font-size: 0.88rem;
    }
    .chip button { padding: 0 5px; background: transparent; color: var(--danger); font-size: 1rem; }
    .hidden { display: none !important; }
    .notice { background: #292415; border: 1px solid #59481d; color: #f6d57a; padding: 10px 12px; border-radius: 10px; font-size: 0.86rem; margin-bottom: 14px; }
    .toast {
      position: fixed; bottom: 18px; right: 18px;
      background: var(--ok); color: #091b10; font-weight: 600;
      padding: 10px 14px; border-radius: 10px; z-index: 99;
    }
    .modal-bg {
      position: fixed; inset: 0; background: rgba(0,0,0,0.65);
      display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 50;
    }
    .modal { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 18px; width: 100%; max-width: 520px; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Mochi Admin</h1>
        <p class="sub">Хүмүүсийн чат харах, хэллэг ба хариултыг гараар засаж сургах самбар</p>
      </div>
      <div class="row">
        <a href="/" style="color:var(--accent);text-decoration:none;font-size:0.9rem;">← Чат руу буцах</a>
        <button id="logoutBtn" class="ghost small hidden">Гарах</button>
      </div>
    </header>

    <div id="loginBox" class="card" style="max-width:420px;margin:40px auto;">
      <h2 style="margin:0 0 8px;font-size:1.1rem;">Админ нэвтрэх</h2>
      <p class="sub" style="margin-bottom:12px;">Render дээр тохируулсан <code>ADMIN_PASSWORD</code> нууц үгээ оруулна уу.</p>
      <input id="pwdInput" type="password" placeholder="Нууц үг..." style="margin-bottom:10px;" />
      <button id="loginBtn" style="width:100%;">Нэвтрэх</button>
      <p id="loginErr" style="color:var(--danger);font-size:0.86rem;margin:10px 0 0;"></p>
    </div>

    <div id="panel" class="hidden">
      <div class="notice">
        Render-ийн үнэгүй сервер унтах эсвэл дахин асахад диск дээрх лог, сургасан жишээнүүд устаж болно. Чухал мэдээллээ <strong>Backup татах</strong> товчоор хадгалж аваарай.
      </div>

      <div class="stats">
        <div class="stat"><div class="num" id="statLogs">0</div><div class="lbl">Чат түүх</div></div>
        <div class="stat"><div class="num" id="statEx">0</div><div class="lbl">Сургасан хариулт</div></div>
        <div class="stat"><div class="num" id="statPhrases">0</div><div class="lbl">Хэллэгүүд</div></div>
      </div>

      <div class="row" style="justify-content:space-between;margin-bottom:12px;">
        <div class="tabs" style="margin:0;">
          <button class="tab active" data-tab="logs">Чат түүх</button>
          <button class="tab" data-tab="examples">Засаж сургах (Q&A)</button>
          <button class="tab" data-tab="phrases">Хэллэгүүд</button>
        </div>
        <div class="row">
          <button id="refreshBtn" class="ghost small">Шинэчлэх</button>
          <button id="backupBtn" class="ghost small">Backup татах</button>
        </div>
      </div>

      <section id="tab-logs" class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:12px;">
          <input id="logSearch" placeholder="Чат хайх..." style="max-width:300px;" />
          <button id="clearLogsBtn" class="danger small">Бүх лог цэвэрлэх</button>
        </div>
        <div id="logsList"></div>
      </section>

      <section id="tab-examples" class="card hidden">
        <h3 style="margin:0 0 8px;font-size:1rem;">Шинэ сургалтын жишээ нэмэх</h3>
        <p class="sub" style="margin:0 0 10px;">Хэрэглэгч ингэж асуувал Mochi ингэж хариулах ёстой гэж зааж өгнө.</p>
        <input id="exQ" placeholder="Асуулт / хэрэглэгчийн мессеж..." style="margin-bottom:8px;" />
        <textarea id="exA" placeholder="Mochi ингэж хариулах ёстой..."></textarea>
        <div style="margin-top:8px;">
          <button id="addExBtn">Жишээ хадгалах</button>
        </div>
        <hr style="border:none;border-top:1px solid var(--border);margin:16px 0;" />
        <div id="examplesList"></div>
      </section>

      <section id="tab-phrases" class="card hidden">
        <h3 style="margin:0 0 8px;font-size:1rem;">Шинэ хэллэг заах</h3>
        <div class="row" style="margin-top:8px;">
          <input id="phraseInput" placeholder="Жишээ нь: байжий хөөе, юу болоод байна" style="flex:1;min-width:220px;" />
          <button id="addPhraseBtn">Нэмэх</button>
        </div>
        <div id="phrasesList" class="chips"></div>
      </section>
    </div>
  </div>

  <div id="teachModal" class="modal-bg hidden">
    <div class="modal">
      <h3 style="margin:0 0 8px;">Энэ асуултад хариулт засах</h3>
      <p class="sub" style="margin:0 0 8px;">Асуулт:</p>
      <div id="modalQ" class="msg-user" style="margin-bottom:10px;"></div>
      <p class="sub" style="margin:0 0 6px;">Mochi ингэж хариулах ёстой байсан:</p>
      <textarea id="modalA" placeholder="Зөв, хөгжилтэй хариултаа бичээрэй..."></textarea>
      <div class="row" style="justify-content:flex-end;margin-top:12px;">
        <button id="modalCancel" class="ghost">Болих</button>
        <button id="modalSave">Хадгалж сургах</button>
      </div>
    </div>
  </div>

  <div id="toast" class="toast hidden"></div>

  <script>
    let adminPwd = sessionStorage.getItem('mochi_admin_pwd') || '';
    let state = { logs: [], examples: [], phrases: [] };
    let activeQuestion = '';

    const $ = (id) => document.getElementById(id);

    function showToast(msg) {
      const el = $('toast');
      el.textContent = msg;
      el.classList.remove('hidden');
      setTimeout(() => el.classList.add('hidden'), 2200);
    }

    function escapeHtml(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    async function api(url, opts = {}) {
      const res = await fetch(url, {
        ...opts,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': adminPwd,
          ...(opts.headers || {}),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || ('Алдаа: ' + res.status));
      return data;
    }

    async function loadAll() {
      const data = await api('/api/admin/overview');
      state = data;
      $('statLogs').textContent = data.logs.length;
      $('statEx').textContent = data.examples.length;
      $('statPhrases').textContent = data.phrases.length;
      renderLogs();
      renderExamples();
      renderPhrases();
    }

    function renderLogs() {
      const q = $('logSearch').value.trim().toLowerCase();
      const filtered = state.logs.filter(l =>
        !q || l.userMessage.toLowerCase().includes(q) || l.botReply.toLowerCase().includes(q) || (l.userName || '').toLowerCase().includes(q)
      );
      if (!filtered.length) {
        $('logsList').innerHTML = '<p class="sub">Одоогоор чат түүх алга байна.</p>';
        return;
      }
      $('logsList').innerHTML = filtered.map(l => {
        const dt = new Date(l.timestamp).toLocaleString('mn-MN');
        return \`<div class="log-item">
          <div class="meta">
            <span><strong>\${escapeHtml(l.userName || 'Зочин')}</strong> · \${escapeHtml(dt)}</span>
            <button class="small" onclick="openTeach(\${JSON.stringify(l.userMessage).replace(/"/g, '&quot;')})">Засаж сургах</button>
          </div>
          <div class="msg-user">\${escapeHtml(l.userMessage)}</div>
          <div class="msg-bot">\${escapeHtml(l.botReply)}</div>
        </div>\`;
      }).join('');
    }

    function renderExamples() {
      if (!state.examples.length) {
        $('examplesList').innerHTML = '<p class="sub">Одоогоор заасан хариулт алга байна.</p>';
        return;
      }
      $('examplesList').innerHTML = state.examples.map(ex => \`
        <div class="ex-item">
          <div class="meta">
            <span>\${escapeHtml(new Date(ex.createdAt).toLocaleString('mn-MN'))}</span>
            <button class="danger small" onclick="delExample('\${escapeHtml(ex.id)}')">Устгах</button>
          </div>
          <div class="msg-user">\${escapeHtml(ex.question)}</div>
          <div class="msg-bot">\${escapeHtml(ex.idealReply)}</div>
        </div>
      \`).join('');
    }

    function renderPhrases() {
      if (!state.phrases.length) {
        $('phrasesList').innerHTML = '<p class="sub">Хэллэг алга.</p>';
        return;
      }
      $('phrasesList').innerHTML = state.phrases.map(p => \`
        <span class="chip">\${escapeHtml(p)} <button onclick="delPhrase(\${JSON.stringify(p).replace(/"/g, '&quot;')})">×</button></span>
      \`).join('');
    }

    window.openTeach = (q) => {
      activeQuestion = q;
      $('modalQ').textContent = q;
      $('modalA').value = '';
      $('teachModal').classList.remove('hidden');
      $('modalA').focus();
    };

    window.delExample = async (id) => {
      await api('/api/admin/examples/' + encodeURIComponent(id), { method: 'DELETE' });
      showToast('Устгалаа');
      await loadAll();
    };

    window.delPhrase = async (p) => {
      await api('/api/admin/phrases', { method: 'DELETE', body: JSON.stringify({ phrase: p }) });
      showToast('Хэллэг хаслаа');
      await loadAll();
    };

    async function tryLogin(pwd) {
      adminPwd = pwd;
      try {
        await loadAll();
        sessionStorage.setItem('mochi_admin_pwd', pwd);
        $('loginBox').classList.add('hidden');
        $('panel').classList.remove('hidden');
        $('logoutBtn').classList.remove('hidden');
      } catch (err) {
        $('loginErr').textContent = err.message;
        adminPwd = '';
        sessionStorage.removeItem('mochi_admin_pwd');
      }
    }

    $('loginBtn').onclick = () => tryLogin($('pwdInput').value.trim());
    $('pwdInput').onkeydown = (e) => { if (e.key === 'Enter') $('loginBtn').click(); };
    $('logoutBtn').onclick = () => {
      sessionStorage.removeItem('mochi_admin_pwd');
      location.reload();
    };
    $('refreshBtn').onclick = () => loadAll().then(() => showToast('Шинэчлэгдлээ'));
    $('logSearch').oninput = renderLogs;

    $('clearLogsBtn').onclick = async () => {
      if (!confirm('Бүх чат түүхийг устгах уу?')) return;
      await api('/api/admin/logs', { method: 'DELETE' });
      showToast('Лог цэвэрлэгдлээ');
      await loadAll();
    };

    $('addExBtn').onclick = async () => {
      const q = $('exQ').value.trim();
      const a = $('exA').value.trim();
      if (!q || !a) return;
      await api('/api/admin/examples', { method: 'POST', body: JSON.stringify({ question: q, idealReply: a }) });
      $('exQ').value = ''; $('exA').value = '';
      showToast('Хадгалж сургалаа!');
      await loadAll();
    };

    $('addPhraseBtn').onclick = async () => {
      const p = $('phraseInput').value.trim();
      if (!p) return;
      await api('/api/admin/phrases', { method: 'POST', body: JSON.stringify({ phrase: p }) });
      $('phraseInput').value = '';
      showToast('Хэллэг нэмлээ!');
      await loadAll();
    };

    $('modalCancel').onclick = () => $('teachModal').classList.add('hidden');
    $('modalSave').onclick = async () => {
      const a = $('modalA').value.trim();
      if (!a) return;
      await api('/api/admin/examples', { method: 'POST', body: JSON.stringify({ question: activeQuestion, idealReply: a }) });
      $('teachModal').classList.add('hidden');
      showToast('Mochi-д зааж хадгаллаа!');
      await loadAll();
    };

    $('backupBtn').onclick = async () => {
      const data = await api('/api/admin/backup');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mochi-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
    };

    document.querySelectorAll('.tab').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        ['logs', 'examples', 'phrases'].forEach(t => $('tab-' + t).classList.add('hidden'));
        $('tab-' + btn.dataset.tab).classList.remove('hidden');
      };
    });

    if (adminPwd) tryLogin(adminPwd);
  </script>
</body>
</html>`;
}
