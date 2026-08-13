import {
  initOptionalPage,
  paintReceipt,
  saveToHistory
} from './common.js';

const user = await initOptionalPage();

const lastPaymentDateEl =
  document.getElementById(
    'lastPaymentDate'
  );

const currentDateEl =
  document.getElementById(
    'currentDate'
  );

const daysPreviewEl =
  document.getElementById(
    'daysPreview'
  );

const dpcAmountEl =
  document.getElementById(
    'dpcAmount'
  );

const dpcPercentEl =
  document.getElementById(
    'dpcPercent'
  );

currentDateEl.value =
  new Date()
    .toISOString()
    .split('T')[0];

function daysOverdue() {
  const last =
    new Date(
      lastPaymentDateEl.value
    );

  const curr =
    new Date(
      currentDateEl.value
    );

  if (
    isNaN(last) ||
    isNaN(curr)
  ) {
    return 0;
  }

  const diff =
    Math.round(
      (curr - last) /
      (1000 * 60 * 60 * 24)
    );

  return Math.max(0, diff);
}

function updateDaysPreview() {
  daysPreviewEl.textContent =
    daysOverdue().toLocaleString();
}

lastPaymentDateEl.addEventListener(
  'change',
  updateDaysPreview
);

currentDateEl.addEventListener(
  'change',
  updateDaysPreview
);

updateDaysPreview();

document
  .getElementById('dpc-form')
  .addEventListener(
    'submit',
    async (e) => {
      e.preventDefault();

      const days =
        daysOverdue();

      const amount =
        parseFloat(
          dpcAmountEl.value
        ) || 0;

      const percent =
        parseFloat(
          dpcPercentEl.value
        ) || 0;

      const dpcCharge =
        amount *
        (percent / 100) *
        (days / 365);

      const total =
        amount + dpcCharge;

      paintReceipt({
        tag: 'LATE PAYMENT',

        name: 'DPC calculation',

        meta:
          `${days} days overdue · ` +
          `${percent}% annual rate`,

        rows: [
          {
            label:
              'Original bill amount',

            value: amount
          },

          {
            label:
              `DPC (${percent}% p.a. × ` +
              `${days}/365 days)`,

            value: dpcCharge
          }
        ],

        totalLabel:
          'Total payable',

        totalValue: total
      });

      await saveToHistory(
        user,
        'dpc',
        `${days} days overdue on ₹${amount}`,
        total
      );
    }
  );