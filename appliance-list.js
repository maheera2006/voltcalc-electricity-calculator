import {
  initOptionalPage,
  paintReceipt,
  saveToHistory,
  escapeHtml,
  showToast
} from './common.js';

const user = await initOptionalPage();

let applianceList = [];

const listWrap =
  document.getElementById(
    'applianceListWrap'
  );

const listRateEl =
  document.getElementById('listRate');

function renderApplianceListUI() {
  if (applianceList.length === 0) {
    listWrap.innerHTML =
      '<p class="empty-note">No appliances added yet.</p>';

    return;
  }

  listWrap.innerHTML =
    applianceList
      .map(
        (item, i) => `
          <div class="appliance-row">

            <div>
              <div class="item-info">
                ${escapeHtml(item.name)}
              </div>

              <div class="item-meta">
                ${item.power} W ·
                ${item.hours} hrs/day ·
                ${item.days} days/month
              </div>
            </div>

            <button
              type="button"
              class="remove-btn"
              data-index="${i}">
              ✕
            </button>

          </div>
        `
      )
      .join('');

  listWrap
    .querySelectorAll('.remove-btn')
    .forEach(btn => {
      btn.addEventListener(
        'click',
        () => {
          applianceList.splice(
            parseInt(btn.dataset.index),
            1
          );

          renderApplianceListUI();
        }
      );
    });
}

document
  .getElementById('list-add-form')
  .addEventListener('submit', (e) => {
    e.preventDefault();

    const name =
      document
        .getElementById('itemName')
        .value
        .trim();

    if (!name) {
      showToast(
        'Give the appliance a name first.',
        'error'
      );

      return;
    }

    applianceList.push({
      name,

      power:
        parseFloat(
          document.getElementById(
            'itemPower'
          ).value
        ) || 0,

      hours:
        parseFloat(
          document.getElementById(
            'itemHours'
          ).value
        ) || 0,

      days:
        parseFloat(
          document.getElementById(
            'itemDays'
          ).value
        ) || 30
    });

    renderApplianceListUI();

    e.target.reset();

    document.getElementById(
      'itemDays'
    ).value = 30;

    document.getElementById(
      'itemName'
    ).focus();

    showToast(
      `${name} added.`,
      'success'
    );
  });

document
  .getElementById('clearListBtn')
  .addEventListener('click', () => {
    applianceList = [];

    renderApplianceListUI();
  });

document
  .getElementById('calcListBtn')
  .addEventListener('click', async () => {
    if (applianceList.length === 0) {
      showToast(
        'Add at least one appliance first.',
        'error'
      );

      return;
    }

    const rate =
      parseFloat(listRateEl.value) || 0;

    let total = 0;

    const rows =
      applianceList.map(item => {
        const energy =
          (item.power *
            item.hours *
            item.days) /
          1000;

        const cost =
          energy * rate;

        total += cost;

        return {
          label:
            `${item.name} ` +
            `(${item.power}W × ` +
            `${item.hours}h × ` +
            `${item.days}d)`,

          value: cost,

          muted: true
        };
      });

    paintReceipt({
      tag: 'HOUSEHOLD',

      name: 'Combined appliance bill',

      meta:
            `${applianceList.length} appliance${applianceList.length === 1 ? '' : 's'} · ` +
            `₹${rate}/unit`,

      rows,

      totalLabel:
        'Total monthly cost',

      totalValue: total
    });

    await saveToHistory(
      user,
      'list',
      `${applianceList.length} appliance${applianceList.length === 1 ? '' : 's'} combined`,
      total
    );
  });

renderApplianceListUI();