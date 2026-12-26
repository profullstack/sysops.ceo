// sysops.ceo — client glue: CoinPay sign-in + footer
const API = location.origin;

function status(msg) {
  const el = document.getElementById('auth-status');
  if (el) el.textContent = msg;
}

// Get a day pass — open the live CoinPay day-pass checkout. Humans read the
// site free; the pass is what unlocks the machine-readable /api and /mcp.
function getDayPass(btn) {
  btn?.setAttribute('aria-busy', 'true');
  status('Opening the CoinPay day-pass checkout…');
  location.href = `${API}/crawl?from=paywall`;
}

for (const id of ['signin', 'signin2']) {
  document.getElementById(id)?.addEventListener('click', (e) => getDayPass(e.currentTarget));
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
