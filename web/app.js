// sysops.ceo — client glue: CoinPay sign-in + footer
const API = location.origin;

function status(msg) {
  const el = document.getElementById('auth-status');
  if (el) el.textContent = msg;
}

// Sign in with CoinPay — kicks off the OAuth 2.1 (PKCE) flow served by our API.
// On a static-only deploy the endpoint 404s; we say so instead of hanging.
async function signIn(btn) {
  btn?.setAttribute('aria-busy', 'true');
  status('Opening CoinPay…');
  try {
    const r = await fetch(`${API}/api/auth/coinpay/start`, { method: 'POST' });
    if (r.ok) {
      const { authorize_url } = await r.json();
      if (authorize_url) { location.href = authorize_url; return; }
    }
    // OAuth sign-in client not wired yet — send them to the live CoinPay
    // day-pass checkout, which is the pay model for /api and /mcp.
    status('Opening the CoinPay day-pass checkout…');
    location.href = `${API}/crawl?from=signin`;
    return;
  } catch {
    status('Could not reach CoinPay just now — humans read everything free; /api and /mcp take a CoinPay day pass.');
  } finally {
    btn?.setAttribute('aria-busy', 'false');
  }
}

for (const id of ['signin', 'signin2']) {
  document.getElementById(id)?.addEventListener('click', (e) => signIn(e.currentTarget));
}

// Footer — clearnet template (Profullstack network) + Profullstack webring row.
function mountFooter() {
  const root = document.getElementById('footer-root');
  if (!root) return;
  const year = new Date().getFullYear();
  root.innerHTML = `
  <footer class="pf-footer">
    <div class="pf-ring" aria-label="Profullstack webring">
      <a class="pf-ring-link" href="https://rssamplifier.com/ring/profullstack/previous?from=sysops-ceo" rel="prev">‹ prev</a>
      <span class="pf-ring-label">Profullstack webring</span>
      <a class="pf-ring-link" href="https://rssamplifier.com/ring/profullstack/next?from=sysops-ceo" rel="next">next ›</a>
    </div>
    <div class="pf-foot-main">
      <p><strong>sysops.ceo</strong> is part of the <a href="https://profullstack.com/">Profullstack</a> network.</p>
      <nav class="pf-foot-nav" aria-label="Footer">
        <a href="https://profullstack.com/book">Field Guide</a>
        <a href="https://c0mpute.com/book">c0mpute Node Book</a>
        <a href="https://fleetsysops.com/manifesto.md">Manifesto</a>
        <a href="https://github.com/profullstack">GitHub</a>
        <a href="/.well-known/openprofile.md">OpenProfile</a>
      </nav>
      <p class="pf-foot-fine">© ${year} Profullstack · built in prod, root everywhere · CC BY-SA 4.0</p>
    </div>
  </footer>`;
}
mountFooter();
