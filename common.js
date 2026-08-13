import { supabase } from './supabase-client.js';
import { getCurrentUser, requireAuth, signOut } from './auth.js';

/**
 * Escapes user-provided text before inserting it into innerHTML.
 */
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * For pages that REQUIRE login.
 *
 * Used by:
 * - dashboard
 * - history
 *
 * These pages will redirect guests to login.html.
 */
export async function initPage() {
  const user = await requireAuth();

  document.body.classList.remove('auth-pending');

  const loader = document.getElementById('authLoader');
  if (loader) loader.remove();

  if (!user) return null;

  const chip = document.getElementById('userChip');
  if (chip) {
    chip.textContent = user.email;
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', signOut);
  }

  return user;
}

/**
 * For pages that DO NOT require login.
 *
 * Used by:
 * - slab-bill
 * - appliance-cost
 * - appliance-list
 * - late-payment
 *
 * Guests can use these pages.
 * Logged-in users are detected and their calculations can be saved.
 */
export async function initOptionalPage() {
  const user = await getCurrentUser();

  const chip = document.getElementById('userChip');
  const logoutBtn = document.getElementById('logoutBtn');
  const navLinks = document.querySelector('.nav-links');

  if (user) {
    // Logged-in user
    if (chip) {
      chip.textContent = user.email;
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', signOut);
    }

    return user;
  }

  // Guest user
  if (navLinks) {
    navLinks.innerHTML = `
      <a href="login.html" class="nav-link">Log in</a>
      <a href="signup.html" class="btn-primary small">Sign up</a>
    `;
  }

  return null;
}

export const currency = (n) => `₹${Number(n).toFixed(2)}`;

/**
 * Paints the shared receipt component.
 */
export function paintReceipt({
  tag,
  name,
  meta,
  rows,
  totalLabel,
  totalValue
}) {
  document.getElementById('receiptTag').textContent = tag;
  document.getElementById('outName').textContent = name;
  document.getElementById('outMeta').textContent = meta;
  document.getElementById('totalLabel').textContent = totalLabel;
  document.getElementById('totalValue').textContent = currency(totalValue);

  document
    .getElementById('breakdownTable')
    .querySelector('tbody')
    .innerHTML = rows
      .map(
        r => `
          <tr class="${r.muted ? 'slab-row' : ''}">
            <td>${escapeHtml(r.label)}</td>
            <td>${
              r.unit
                ? `${Number(r.value).toFixed(2)} ${escapeHtml(r.unit)}`
                : currency(r.value)
            }</td>
          </tr>
        `
      )
      .join('');
}

/**
 * Saves one calculation to Supabase history.
 *
 * If the visitor is not logged in:
 * - calculation still works
 * - nothing is saved
 * - user gets a message telling them to log in
 */
export async function saveToHistory(user, tool, summary, amount) {
  if (!user) {
    showToast(
      'Calculation complete. Log in to save it to your history.',
      'info'
    );
    return false;
  }

  const { error } = await supabase
    .from('calculations')
    .insert({
      user_id: user.id,
      tool,
      summary,
      amount
    });

  if (error) {
    console.warn('Could not save to history:', error);

    showToast(
      "Calculation complete, but it couldn't be saved to history.",
      'error'
    );

    return false;
  }

  showToast('Calculation saved to your history.', 'success');
  return true;
}

/**
 * Lightweight toast notification.
 */
export function showToast(message, type = 'info') {
  let stack = document.getElementById('toastStack');

  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toastStack';
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  stack.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('toast-show');
  });

  setTimeout(() => {
    toast.classList.remove('toast-show');

    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3200);
}