import { supabase } from './supabase-client.js';
import { initPage, currency } from './common.js';

await initPage();

const historyListEl = document.getElementById('historyList');

async function loadHistory() {
  try {
    const { data, error } = await supabase
      .from('calculations')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;

    if (!data || data.length === 0) {
      historyListEl.innerHTML =
        '<p class="empty-note">No calculations saved yet. Try one of the calculators.</p>';
      return;
    }

    historyListEl.innerHTML = data.map(row => `
      <div class="history-row">

        <div>
          <div class="h-tool">${escapeHtml(row.tool)}</div>

          <div class="h-summary">${escapeHtml(row.summary)}</div>

          <div class="h-date">
            ${new Date(row.created_at).toLocaleString()}
          </div>
        </div>

        <div class="history-actions">

          <div class="h-amount">
            ${currency(row.amount)}
          </div>

          <button
            type="button"
            class="delete-history-btn"
            data-id="${row.id}"
            title="Delete this calculation"
            aria-label="Delete this calculation"
          >
            🗑️
          </button>

        </div>

      </div>
    `).join('');

    document
      .querySelectorAll('.delete-history-btn')
      .forEach(button => {
        button.addEventListener('click', () => {
          deleteHistoryItem(button.dataset.id);
        });
      });

  } catch (err) {
    historyListEl.innerHTML =
      '<p class="empty-note">Couldn\'t load history. Make sure the "calculations" table exists in Supabase (see README).</p>';

    console.warn(err);
  }
}

async function deleteHistoryItem(id) {
  const confirmed = confirm(
    'Delete this calculation from your history?\n\nThis cannot be undone.'
  );

  if (!confirmed) return;

  try {
    const { error } = await supabase
      .from('calculations')
      .delete()
      .eq('id', id);

    if (error) throw error;

    await loadHistory();

  } catch (err) {
    console.error('Could not delete calculation:', err);

    alert('Couldn\'t delete this calculation. Please try again.');
  }
}

function escapeHtml(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

loadHistory();