import {
  initOptionalPage,
  paintReceipt,
  saveToHistory
} from './common.js';

const user = await initOptionalPage();

const APPLIANCE_PRESETS = {
  'Air Conditioner': 1500,
  'Refrigerator': 150,
  'Ceiling Fan': 75,
  'LED Bulb': 9,
  'Tube Light': 40,
  'Television': 100,
  'Washing Machine': 500,
  'Desktop Computer': 200,
  'Microwave Oven': 1200,
  'Water Heater (Geyser)': 2000,
  'Custom / Other': 0
};

const applianceSelectEl =
  document.getElementById('applianceSelect');

const appliancePowerEl =
  document.getElementById('appliancePower');

const applianceHoursEl =
  document.getElementById('applianceHours');

const applianceRateEl =
  document.getElementById('applianceRate');

Object.keys(APPLIANCE_PRESETS).forEach(name => {
  const opt = document.createElement('option');

  opt.value = name;
  opt.textContent = name;

  applianceSelectEl.appendChild(opt);
});

applianceSelectEl.addEventListener(
  'change',
  () => {
    appliancePowerEl.value =
      APPLIANCE_PRESETS[
        applianceSelectEl.value
      ] || '';
  }
);

applianceSelectEl.dispatchEvent(
  new Event('change')
);

document
  .getElementById('appliance-form')
  .addEventListener('submit', async (e) => {
    e.preventDefault();

    const power =
      parseFloat(appliancePowerEl.value) || 0;

    const hours =
      parseFloat(applianceHoursEl.value) || 0;

    const rate =
      parseFloat(applianceRateEl.value) || 0;

    const energyPerDay =
      (power * hours) / 1000;

    const costPerDay =
      energyPerDay * rate;

    const costPerMonth =
      costPerDay * 30;

    const costPerYear =
      costPerDay * 365;

    const name =
      applianceSelectEl.value;

    paintReceipt({
      tag: 'APPLIANCE',

      name,

      meta:
        `${power} W · ${hours} hrs/day`,

      rows: [
        {
          label: 'Energy consumed per day',
          value: energyPerDay,
          unit: 'kWh'
        },

        {
          label: 'Cost per day',
          value: costPerDay
        },

        {
          label: 'Cost per month (30 days)',
          value: costPerMonth
        },

        {
          label: 'Cost per year (365 days)',
          value: costPerYear
        }
      ],

      totalLabel: 'Estimated monthly cost',

      totalValue: costPerMonth
    });

    await saveToHistory(
      user,
      'appliance',
      `${name} · ${power}W × ${hours}h/day`,
      costPerMonth
    );
  });