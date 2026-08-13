import {
  initOptionalPage,
  paintReceipt,
  saveToHistory,
  showToast
} from './common.js';

const user = await initOptionalPage();

const TARIFFS = {
  domestic: {
    label: 'Domestic',
    fixedCharge: 50,
    meterRent: 20,
    dutyPercent: 5,
    fuelChargeRate: 2.30,
    slabs: [
      { upto: 100, rate: 3.00 },
      { upto: 200, rate: 4.50 },
      { upto: 300, rate: 6.00 },
      { upto: 400, rate: 7.10 },
      { upto: Infinity, rate: 8.50 }
    ]
  },

  commercial: {
    label: 'Commercial',
    fixedCharge: 150,
    meterRent: 30,
    dutyPercent: 8,
    fuelChargeRate: 2.80,
    slabs: [
      { upto: 100, rate: 6.00 },
      { upto: 300, rate: 7.50 },
      { upto: Infinity, rate: 9.00 }
    ]
  }
};

const prevReadingEl = document.getElementById('prevReading');
const currReadingEl = document.getElementById('currReading');
const connectionTypeEl = document.getElementById('connectionType');
const bplConsumerEl = document.getElementById('bplConsumer');
const unitsPreviewEl = document.getElementById('unitsPreview');
const consumerNameEl = document.getElementById('consumerName');
const rateTableWrap = document.getElementById('rateTableWrap');

function unitsConsumed() {
  const prev = parseFloat(prevReadingEl.value) || 0;
  const curr = parseFloat(currReadingEl.value) || 0;

  return Math.max(0, curr - prev);
}

function calculateEnergyCharge(units, slabs) {
  let remaining = units;
  let lastCap = 0;

  const breakdown = [];
  let energyCharge = 0;

  for (const slab of slabs) {
    if (remaining <= 0) break;

    const slabSize = slab.upto - lastCap;

    const unitsInSlab = Math.min(
      remaining,
      slabSize
    );

    if (unitsInSlab > 0) {
      const cost = unitsInSlab * slab.rate;

      energyCharge += cost;

      breakdown.push({
        label:
          `${lastCap + 1}–` +
          `${slab.upto === Infinity ? '∞' : slab.upto}` +
          ` units @ ₹${slab.rate.toFixed(2)}`,

        value: cost,
        muted: true
      });
    }

    remaining -= unitsInSlab;
    lastCap = slab.upto;
  }

  return {
    energyCharge,
    breakdown
  };
}

function renderRateTable() {
  const tariff = TARIFFS[connectionTypeEl.value];

  let lastCap = 0;

  let html = `
    <table>
      <thead>
        <tr>
          <th>Slab (units)</th>
          <th>Rate</th>
        </tr>
      </thead>
      <tbody>
  `;

  tariff.slabs.forEach(s => {
    html += `
      <tr>
        <td>
          ${lastCap + 1}–${s.upto === Infinity ? 'above' : s.upto}
        </td>
        <td>₹${s.rate.toFixed(2)}/unit</td>
      </tr>
    `;

    lastCap = s.upto;
  });

  html += `
      </tbody>
    </table>

    <p style="margin-top:8px;">
      Fixed: ₹${tariff.fixedCharge}
      · Meter rent: ₹${tariff.meterRent}
      · Fuel: ₹${tariff.fuelChargeRate}/unit
      · Duty: ${tariff.dutyPercent}%
    </p>
  `;

  rateTableWrap.innerHTML = html;
}

function updateUnitsPreview() {
  unitsPreviewEl.textContent =
    unitsConsumed().toLocaleString();
}

document
  .getElementById('slab-form')
  .addEventListener('submit', async (e) => {
    e.preventDefault();

    const units = unitsConsumed();

    if (units <= 0) {
      showToast(
        'Current reading must be greater than the previous reading.',
        'error'
      );
      return;
    }

    const tariff =
      TARIFFS[connectionTypeEl.value];

    const isBpl =
      bplConsumerEl.checked;

    const {
      energyCharge,
      breakdown
    } = calculateEnergyCharge(
      units,
      tariff.slabs
    );

    const fuelCharge =
      units * tariff.fuelChargeRate;

    const duty =
      isBpl
        ? 0
        : (energyCharge * tariff.dutyPercent) / 100;

    const total =
      energyCharge +
      tariff.fixedCharge +
      tariff.meterRent +
      fuelCharge +
      duty;

    const rows = [
      ...breakdown,

      {
        label: 'Energy charge',
        value: energyCharge
      },

      {
        label: 'Fixed charge',
        value: tariff.fixedCharge
      },

      {
        label: 'Meter rent',
        value: tariff.meterRent
      },

      {
        label: 'Fuel charge',
        value: fuelCharge
      },

      {
        label: 'Reactive charge (not applicable)',
        value: 0,
        muted: true
      },

      {
        label: isBpl
          ? 'Electricity duty (waived — BPL)'
          : `Electricity duty (${tariff.dutyPercent}%)`,
        value: duty
      }
    ];

    const name =
      consumerNameEl.value.trim() ||
      'Consumer';

    paintReceipt({
      tag: tariff.label.toUpperCase(),

      name,

      meta:
        `${units.toLocaleString()} kWh · ` +
        `${tariff.label} connection`,

      rows,

      totalLabel: 'Total payable',

      totalValue: total
    });

    await saveToHistory(
      user,
      'slab',
      `${name} · ${units} kWh (${tariff.label})`,
      total
    );
  });

prevReadingEl.addEventListener(
  'input',
  updateUnitsPreview
);

currReadingEl.addEventListener(
  'input',
  updateUnitsPreview
);

connectionTypeEl.addEventListener(
  'change',
  renderRateTable
);

renderRateTable();
updateUnitsPreview();