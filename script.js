// Simple cart + UI feedback
(() => {
  const STORAGE_KEY = 'jackets_cart_v1';

  function readCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function writeCart(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function formatINR(amount) {
    const n = Number(amount);
    if (Number.isNaN(n)) return String(amount);
    return '₹ ' + n.toLocaleString('en-IN');
  }

  function getPriceFromCard(card) {
    const el = card.querySelector('.product-price');
    if (!el) return 0;
    const txt = el.textContent.replace(/[^0-9]/g, '');
    return Number(txt || 0);
  }

  function updateCartCount() {
    const badge = document.querySelector('[data-cart-count]');
    if (!badge) return;
    const cart = readCart();
    const total = cart.reduce((sum, item) => sum + (item.qty || 0), 0);
    badge.textContent = total;
  }

  function showToast(message) {
    const existing = document.querySelector('.bb-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'bb-toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 220);
    }, 1400);
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart');
    if (!btn) return;

    const card = btn.closest('.product-card');
    if (!card) return;

    const img = card.querySelector('.product-img');
    const price = getPriceFromCard(card);
    const title = img?.getAttribute('alt') || 'Jackets';

    const cart = readCart();

    // Simple identity: by image src (best effort)
    const key = img?.getAttribute('src') || title + ':' + price;
    const found = cart.find((x) => x.key === key);
    if (found) {
      found.qty = (found.qty || 0) + 1;
    } else {
      cart.push({ key, title, price, qty: 1 });
    }

    writeCart(cart);
    updateCartCount();

    btn.textContent = 'Added';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Add to Cart';
      btn.disabled = false;
    }, 900);

    showToast(`${title} • ${formatINR(price)} added`);
  });

  document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();

    // Persisted button state is not needed; just ensure hover works.
  });
})();

