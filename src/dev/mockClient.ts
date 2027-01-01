// Not through the client barrel: its client.ts loads this file, so that would be a loop
import { createApolloClient } from '~/graphql/client/createApolloClient';
import { addDays, daysBetween, startOfToday, toIsoDate } from '~/lib/dates';
import { roundPence } from '~/lib/format';
import { getPaydays } from '~/lib/payday';
import { useAuthStore } from '~/state/auth';
import { fakeRecurring } from '~/test/builders';
import { apiDate, apiDateFromToday as fromToday } from '~/test/dates';
import {
  createFakeApi,
  DEFAULT_USER,
  FakeAccount,
  FakeAccountChange,
  FakeBudget,
  FakeNote,
  FakeOneOffPayment,
  FakePaidPayment,
  FakePayCycle,
  fakeRecord,
  FakeRecurringPayment
} from '~/test/fakeApi';

/*
 * Development only (VITE_MOCK_API=true): the app runs against the in-memory fake API from the
 * tests, already signed in, so pages can be reviewed and screenshotted without the real API or a
 * database. Data resets on every page load. Add ?mock=<scenario> to the URL for other states:
 *   setup    - no budget yet, so setup shows
 *   payday   - today is payday, so the payday prompt shows
 *   away     - payday too, but the app wasn't opened for the last three, so it adds three pays
 *   empty    - a budget with no payments or notes
 *   overdrawn - more going out before payday than is in the bank
 *   debts    - the design's debts: a mortgage with its rate ending, a credit card, car finance and a
 *              loan from family
 *   reminders - the design's reminders: Spotify overdue, renewals, dated notes
 *   interest - away for three months: three interest payments added at once, and the debts
 *   many     - long lists, so the desktop tables page: 12 debts and 30 or more payments on every
 *              Dashboard and Recurring tab
 *   duetoday - Spotify gone by unpaid, Netflix due today with its reminder cleared the day before,
 *              and broadband due today as well
 *   spending - six pay cycles of payments for the Spending page, a fortnight into the latest
 *   design   - several accounts, debts, renewals and quarterly payments together, for the money pages
 *   signedout - nobody signed in, so / shows the landing page
 */

// The next Saturday after today
const comingSaturday = () => {
  const today = startOfToday();
  return addDays(today, (6 - today.getDay() + 7) % 7 || 7);
};
const addMonths = (date: Date, months: number) =>
  new Date(date.getFullYear(), date.getMonth() + months, date.getDate());

/*
 * A recurring payment due some days from today: monthly, first paid a year before unless
 * startedInDays says when, and renewing if renewInDays is given. A debt brings its balance, the
 * interest built up since its last payment, and its past payments.
 */
const mockPayment = ({
  dueInDays,
  startedInDays = dueInDays - 365,
  renewInDays,
  debt,
  paid = 3,
  ...fields
}: Pick<FakeRecurringPayment, 'id' | 'name' | 'amount' | 'category'> &
  Partial<Omit<FakeRecurringPayment, 'debt'>> & {
    dueInDays: number;
    startedInDays?: number;
    renewInDays?: number;
    // Paid monthly, with a balance set from a statement a few weeks ago, and perhaps a rate that
    // ends some days from today
    debt?: { balance: number; startingBalance: number; apr: number; rateEndsInDays?: number };
    // How many past payments a debt has, for its history
    paid?: number;
  }): FakeRecurringPayment =>
  fakeRecurring({
    firstPaymentDate: fromToday(startedInDays),
    nextDueDate: fromToday(dueInDays),
    renewalDate: renewInDays === undefined ? null : fromToday(renewInDays),
    ...(debt && {
      history: pastPayments({ amount: fields.amount, dueInDays, debt, count: paid }),
      // Its last payment was a month before the next
      debt: {
        balance: debt.balance,
        startingBalance: debt.startingBalance,
        apr: debt.apr,
        rateEndsOn: debt.rateEndsInDays === undefined ? null : fromToday(debt.rateEndsInDays),
        balanceUpdatedAt: fromToday(-21),
        accrued: 0,
        accruedTo: fromToday(dueInDays - 30)
      }
    }),
    ...fields
  });

// Netflix's last nine months: up from £18 three months ago, and one skipped
const netflixHistory = () =>
  Array.from({ length: 9 }, (_, i) => {
    const dates = [apiDate(toIsoDate(addMonths(startOfToday(), -(i + 1))))];
    const record =
      i === 5
        ? fakeRecord('SKIPPED', { dates })
        : fakeRecord('PAID', { dates, balanceChange: i < 3 ? -20 : -18 });
    return { ...record, open: false };
  });

// Easy access since its history started: interest each month, money moved in and out, and a
// balance typed in
const easyAccessHistory = (): FakeAccountChange[] => {
  const change = (
    kind: FakeAccountChange['kind'],
    {
      days,
      amount,
      after,
      name = null
    }: { days: number; amount: number; after: number; name?: string | null }
  ) => ({
    id: `easy-${kind}-${days}`,
    kind,
    date: fromToday(days),
    change: amount,
    balanceAfter: after,
    name
  });
  return [
    change('BALANCE_SET', { days: -9, amount: -4.12, after: 4200 }),
    change('MOVE_IN', { days: -18, amount: 500, after: 4204.12, name: 'Current account' }),
    change('INTEREST', { days: -32, amount: 12.42, after: 3704.12 }),
    change('MOVE_OUT', { days: -47, amount: -250, after: 3691.7, name: 'Current account' }),
    change('INTEREST', { days: -62, amount: 13.09, after: 3941.7 }),
    change('INTEREST', { days: -93, amount: 13.27, after: 3928.61 }),
    change('OPENING', { days: -120, amount: 3915.34, after: 3915.34 })
  ];
};

// The accounts scenario's other spending accounts: a joint one for bills, a holiday one that
// would go below £0 before payday, and a spare card that's already below it
const demoSpendingAccounts = (): FakeAccount[] => [
  {
    id: 'joint',
    name: 'Joint bills',
    kind: 'SPENDING',
    balance: 2105,
    counts: true,
    interest: null,
    purpose: 'Shared household bills',
    balanceUpdatedAt: fromToday(-3)
  },
  {
    id: 'holiday',
    name: 'Holiday spending',
    kind: 'SPENDING',
    balance: 180,
    counts: true,
    interest: null,
    purpose: null,
    balanceUpdatedAt: fromToday(0)
  },
  {
    // Already below £0, with nothing going out of it before payday
    id: 'spare',
    name: 'Spare card',
    kind: 'SPENDING',
    balance: -40,
    counts: true,
    interest: null,
    purpose: null,
    balanceUpdatedAt: fromToday(-1)
  }
];

// Bills out of Joint bills, water not saying which account yet, and a top-up into it
const demoJointPayments = (): FakeRecurringPayment[] => [
  mockPayment({
    id: 'energy',
    name: 'Energy',
    amount: 120,
    category: 'BILLS',
    dueInDays: 7,
    account: 'joint'
  }),
  mockPayment({
    id: 'broadband',
    name: 'Broadband',
    amount: 32,
    category: 'BILLS',
    dueInDays: 12,
    account: 'joint'
  }),
  mockPayment({ id: 'water', name: 'Water', amount: 43.02, category: 'BILLS', dueInDays: 16 }),
  mockPayment({
    id: 'joint-top-up',
    name: 'Joint bills top-up',
    amount: 600,
    category: 'BILLS',
    dueInDays: 5,
    paysInto: 'joint'
  })
];

// Policies that renew each year, and cover paid for by the quarter
const demoYearlyPayments = (): FakeRecurringPayment[] => [
  mockPayment({
    id: 'home-insurance',
    name: 'Home insurance',
    amount: 312,
    category: 'BILLS',
    frequency: 'ANNUALLY',
    dueInDays: 75
  }),
  mockPayment({
    id: 'car-tax',
    name: 'Car tax',
    amount: 195,
    category: 'TRANSPORT',
    frequency: 'ANNUALLY',
    dueInDays: 132
  }),
  mockPayment({
    id: 'boiler',
    name: 'Boiler cover',
    amount: 84,
    category: 'BILLS',
    frequency: 'QUARTERLY',
    dueInDays: 48
  }),
  mockPayment({
    id: 'breakdown',
    name: 'Breakdown cover',
    amount: 129,
    category: 'TRANSPORT',
    frequency: 'ANNUALLY',
    dueInDays: 222
  })
];

const demoHolidayPayments = (): FakeOneOffPayment[] => [
  {
    id: 'hotel',
    name: 'Hotel deposit',
    amount: 220,
    dueDate: fromToday(9),
    type: 'EXPENSE',
    category: 'HOLIDAYS',
    account: 'holiday'
  }
];

// Payday itself on some, a fortnight ago on the Spending page's, otherwise the last Friday
const demoPayday = (scenario: string | null) => {
  const today = startOfToday();
  if (scenario === 'payday' || scenario === 'away') {
    return { type: 'SET_DAY' as const, dayOfMonth: today.getDate() };
  }
  if (scenario === 'spending') return SPENDING_PAYDAY;
  return { type: 'LAST_WEEKDAY' as const, weekday: 'FRIDAY' as const, dayOfMonth: null };
};

// The design's example data, moved so it's always current
const demoBudget = (scenario: string | null): FakeBudget => {
  const today = startOfToday();
  const payday = demoPayday(scenario);

  const budget: FakeBudget = {
    id: 'budget-1',
    bankBalance: scenario === 'overdrawn' ? 420 : 10000,
    monthlyIncome: 3600,
    // Typed in two days ago, so a one-off logged as paid before then leaves it alone
    currentAccount: { balanceUpdatedAt: fromToday(-2) },
    // As the API starts a budget: weekend and bank holiday dates go out the next working day
    nonWorkingDay: 'NEXT',
    // The design's savings: a Cash ISA last updated five weeks ago, so its reminder shows
    accounts: [
      {
        id: 'easy',
        name: 'Easy access',
        kind: 'SAVINGS',
        balance: 4200,
        // Counted in the accounts and design scenarios, so the bank balance opens as a dialog
        counts: scenario === 'accounts' || scenario === 'design',
        // Paid yesterday, so the app adds it as it opens and asks to check it. Away for three
        // months in the interest scenario, so it adds three.
        interest: {
          rate: 4.1,
          frequency: 'MONTHLY',
          day: addDays(startOfToday(), -1).getDate(),
          nextDate:
            scenario === 'interest'
              ? apiDate(toIsoDate(addMonths(addDays(startOfToday(), -1), -2)))
              : fromToday(-1),
          accrued: 0,
          accruedTo: fromToday(-31)
        },
        purpose: null,
        iconUrl: 'https://www.google.com/s2/favicons?sz=128&domain=trading212.com',
        balanceUpdatedAt: fromToday(-9),
        history: easyAccessHistory()
      },
      {
        id: 'isa',
        name: 'Cash ISA',
        kind: 'SAVINGS',
        balance: 8650,
        counts: false,
        interest: {
          rate: 4.5,
          frequency: 'MONTHLY',
          day: addDays(startOfToday(), 10).getDate(),
          nextDate: fromToday(10),
          // Building up since its last payment
          accrued: 0,
          accruedTo: fromToday(-20)
        },
        purpose: null,
        balanceUpdatedAt: fromToday(-36)
      },
      {
        id: 'pot',
        name: 'Bills pot',
        kind: 'SAVINGS',
        balance: 1240,
        counts: false,
        interest: null,
        purpose: 'For yearly bills',
        balanceUpdatedAt: fromToday(0)
      }
    ],
    // The payday scenario hasn't started this cycle yet, so the prompt shows
    cycleStartedOn:
      scenario === 'payday'
        ? null
        : scenario === 'away'
          ? apiDate(toIsoDate(addMonths(today, -3)))
          : fromToday(0),
    payday: {
      id: 'payday-1',
      frequency: 'MONTHLY',
      weekday: null,
      firstPayDate: null,
      bankHolidayRegion: 'ENGLAND_AND_WALES',
      overrides: [],
      ...payday
    },
    recurringPayments: [
      mockPayment({
        id: 'netflix',
        name: 'Netflix',
        amount: 20,
        category: 'SUBSCRIPTIONS',
        dueInDays: 0,
        startedInDays: -273,
        history: netflixHistory(),
        // A logo from its website; the rest show their letter
        iconUrl: 'https://www.google.com/s2/favicons?sz=128&domain=netflix.com'
      }),
      mockPayment({
        id: 'mortgage',
        name: 'Mortgage',
        amount: scenario === 'overdrawn' ? 1250 : 750,
        category: 'BILLS',
        // On payday it's left over from the last cycle, so the prompt offers to move it on
        dueInDays: scenario === 'payday' ? -2 : 24,
        startedInDays: -247
      }),
      mockPayment({
        // Its next payment is its last, so the amber Last one tag shows
        id: 'gym',
        name: 'Gym membership',
        amount: 32,
        category: 'PERSONAL_CARE',
        dueInDays: 12,
        startedInDays: -353,
        lastPaymentDate: fromToday(12)
      }),
      mockPayment({
        id: 'prime',
        name: 'Amazon Prime',
        amount: 95,
        category: 'SUBSCRIPTIONS',
        frequency: 'ANNUALLY',
        dueInDays: 272,
        startedInDays: -93
      }),
      mockPayment({
        // Weekly, so it's due more than once before payday: the ×2 tag and its dates
        id: 'cleaner',
        name: 'Cleaner',
        amount: 50,
        category: 'BILLS',
        frequency: 'WEEKLY',
        dueInDays: 1,
        startedInDays: -27
      }),
      mockPayment({
        // Due on the coming Saturday, so it goes out the Monday after: the Moved from tag
        id: 'car-insurance',
        name: 'Car insurance',
        amount: 52,
        category: 'BILLS',
        dueInDays: daysBetween(startOfToday(), comingSaturday()),
        firstPaymentDate: apiDate(toIsoDate(addMonths(comingSaturday(), -6)))
      }),
      mockPayment({
        id: 'isa-top-up',
        name: 'ISA top-up',
        amount: 250,
        category: 'SAVINGS',
        dueInDays: 3,
        firstPaymentDate: apiDate(toIsoDate(addMonths(addDays(startOfToday(), 3), -6))),
        paysInto: 'isa'
      })
    ],
    oneOffPayments: [
      {
        id: 'shopping',
        name: 'Shopping',
        amount: 10,
        dueDate: fromToday(7),
        type: 'INCOME',
        category: 'GENERAL'
      },
      {
        id: 'birthday',
        name: 'Birthday',
        amount: 75,
        dueDate: fromToday(scenario === 'payday' ? -10 : 18),
        type: 'EXPENSE',
        category: 'GIFTS'
      }
    ],
    notes: [
      ['Update this note', 'BLUE', 0],
      ['Added a new note', 'GREEN', 1],
      ['Test Note\n\nDo Da Dee', 'AMBER', 2],
      ['New Note', 'VIOLET', 3],
      ['I am a long note\nI am a long note\nI am a long note\nI am a long note', 'ROSE', 4]
    ]
      .map(([body, color, age], index): FakeNote => {
        const at = new Date(Date.now() - Number(age) * 3_600_000).toISOString();
        return {
          id: `note-${index + 1}`,
          body: String(body),
          color: String(color),
          createdAt: at,
          updatedAt: at
        };
      })
      .concat([
        {
          // On the cleaner, so a weekly payment shows its note chip as well
          id: 'note-cleaner',
          body: 'Sarah. Cash or a bank transfer. Skip the weeks we are away in December.',
          color: 'AMBER',
          createdAt: new Date(Date.now() - 86_400_000).toISOString(),
          updatedAt: new Date(Date.now() - 86_400_000).toISOString(),
          payment: 'cleaner'
        }
      ])
  };

  if (scenario === 'spending') {
    const payCycles = demoPayCycles(SPENDING_PAYDAY);
    return { ...budget, payCycles, cycleStartedOn: payCycles[0].start, oneOffPayments: [] };
  }
  if (scenario === 'empty') {
    return { ...budget, recurringPayments: [], oneOffPayments: [], notes: [] };
  }
  if (scenario === 'debts' || scenario === 'interest') {
    return { ...budget, recurringPayments: [...budget.recurringPayments, ...demoDebts()] };
  }
  if (scenario === 'many') {
    return {
      ...budget,
      recurringPayments: [
        ...budget.recurringPayments,
        ...demoDebts(),
        ...demoManyDebts(),
        ...demoManyBills()
      ],
      oneOffPayments: [...budget.oneOffPayments, ...demoManyOneOffs()]
    };
  }
  if (scenario === 'design') {
    // A bit of everything the money pages show: several accounts, debts, renewals and quarterly bills
    return {
      ...budget,
      payCycles: demoPayCycles(payday, DEBT_ROWS),
      accounts: [...demoSpendingAccounts(), ...(budget.accounts ?? [])],
      recurringPayments: [
        ...budget.recurringPayments,
        ...demoJointPayments(),
        ...demoDebts().filter(debt => debt.id !== 'mortgage'),
        ...demoYearlyPayments()
      ],
      oneOffPayments: [...budget.oneOffPayments, ...demoHolidayPayments()]
    };
  }
  if (scenario === 'accounts') {
    return {
      ...budget,
      accounts: [...demoSpendingAccounts(), ...(budget.accounts ?? [])],
      recurringPayments: [...budget.recurringPayments, ...demoJointPayments()],
      oneOffPayments: [...budget.oneOffPayments, ...demoHolidayPayments()]
    };
  }
  if (scenario === 'payday') {
    // A second account to spend from, with a bill left over from last cycle out of it and its
    // top-up due today, so the prompt shows which account each goes out of
    return {
      ...budget,
      accounts: [demoSpendingAccounts()[0], ...(budget.accounts ?? [])],
      recurringPayments: [
        ...budget.recurringPayments,
        mockPayment({
          id: 'energy',
          name: 'Energy',
          amount: 120,
          category: 'BILLS',
          dueInDays: -3,
          account: 'joint'
        }),
        mockPayment({
          id: 'joint-top-up',
          name: 'Joint bills top-up',
          amount: 600,
          category: 'BILLS',
          dueInDays: 0,
          paysInto: 'joint'
        })
      ]
    };
  }
  if (scenario === 'duetoday') {
    // Each due today gets its own alert, clearing a reminder ahead of the day leaves the alert to
    // mark it paid, and one gone by shows only as overdue, even with its due today cleared
    const cleared = (key: string) => ({ key, read: true, cleared: true, snoozedUntil: null });
    return {
      ...budget,
      recurringPayments: [
        ...budget.recurringPayments,
        mockPayment({
          id: 'broadband',
          name: 'Broadband',
          amount: 41.74,
          category: 'BILLS',
          dueInDays: 0
        }),
        mockPayment({
          id: 'spotify',
          name: 'Spotify',
          amount: 20,
          category: 'SUBSCRIPTIONS',
          dueInDays: -1
        })
      ],
      reminderStates: [
        cleared(`due:netflix:${toIsoDate(today)}`),
        cleared(`due:spotify:${toIsoDate(addDays(today, -1))}`),
        cleared(`duetoday:spotify:${toIsoDate(addDays(today, -1))}`)
      ]
    };
  }
  if (scenario === 'reminders') {
    return {
      ...budget,
      recurringPayments: [...budget.recurringPayments, ...demoReminderPayments()],
      notes: [...demoDatedNotes(), ...budget.notes]
    };
  }
  return budget;
};

const SPENDING_PAYDAY = {
  type: 'SET_DAY' as const,
  dayOfMonth: addDays(startOfToday(), -14).getDate()
};

// Days into the cycle, name, category, amount and anything else about it
type PaidRow = [number, string, string, number, Partial<FakePaidPayment>?];
const MONTHLY = { frequency: 'MONTHLY' } as const;

const regularPayments = (energy: number): PaidRow[] => [
  [4, 'Mortgage', 'BILLS', 750, MONTHLY],
  [4, 'Council tax', 'BILLS', 148, MONTHLY],
  [5, 'Energy', 'BILLS', energy, MONTHLY],
  [4, 'Netflix', 'SUBSCRIPTIONS', 20, MONTHLY],
  [4, 'Car insurance', 'TRANSPORT', 52, MONTHLY],
  [4, 'Cleaner', 'BILLS', 50, { frequency: 'WEEKLY' }],
  [11, 'Cleaner', 'BILLS', 50, { frequency: 'WEEKLY' }],
  [13, 'Gym membership', 'PERSONAL_CARE', 32, MONTHLY],
  [4, 'ISA top-up', 'SAVINGS', 250, { ...MONTHLY, paysInto: 'isa' }]
];
// The ones the current cycle hasn't got to yet
const laterPayments: PaidRow[] = [
  [18, 'Cleaner', 'BILLS', 50, { frequency: 'WEEKLY' }],
  [25, 'Cleaner', 'BILLS', 50, { frequency: 'WEEKLY' }]
];
const foodShops = (amounts: number[], every: number) =>
  amounts.map((amount, i): PaidRow => [
    2 + i * every,
    i % 3 === 2 ? 'Lidl' : 'Tesco',
    'GROCERIES',
    amount
  ]);

// The design's six cycles, oldest first. The first is from before amounts were kept.
const SPENDING_CYCLES: PaidRow[][] = [
  [
    ...regularPayments(71.2).map(([day, name, category, amount, more]): PaidRow => [
      day,
      name,
      category,
      amount,
      { ...more, estimated: name === 'Energy' }
    ]),
    ...laterPayments,
    ...foodShops([61.4, 48.2, 30.9, 66.1], 7),
    [9, 'Edinburgh hotel', 'HOLIDAYS', 284],
    [12, 'Shell', 'TRANSPORT', 51.3],
    [16, 'Dishoom', 'EATING_OUT', 62.4],
    [21, 'Window cleaner', 'BILLS', 0, { amount: null }]
  ],
  [
    ...regularPayments(74.5),
    ...laterPayments,
    ...foodShops([58.9, 62.3, 27.4, 59.8], 7),
    [6, 'Shell', 'TRANSPORT', 49.7],
    [15, 'Nando’s', 'EATING_OUT', 33.2],
    [20, 'Uniqlo', 'SHOPPING', 74.8]
  ],
  [
    ...regularPayments(88.1),
    ...laterPayments,
    ...foodShops([63.2, 51.7, 33.3, 57.5], 7),
    [8, 'Shell', 'TRANSPORT', 53.1],
    [17, 'Cinema', 'ENTERTAINMENT', 22],
    [22, 'Boots', 'PERSONAL_CARE', 18.4]
  ],
  [
    ...regularPayments(95.3),
    ...laterPayments,
    ...foodShops([60.1, 66.6, 29.9, 64.2], 7),
    [7, 'Shell', 'TRANSPORT', 54],
    [12, 'Gig tickets', 'ENTERTAINMENT', 88],
    [19, 'Dishoom', 'EATING_OUT', 58.1]
  ],
  [
    ...regularPayments(104.8),
    ...laterPayments,
    ...foodShops([72.4, 83.1, 41.6, 118.9], 7),
    [5, 'Christmas presents', 'GIFTS', 164.5],
    [11, 'John Lewis', 'GIFTS', 89],
    [9, 'Shell', 'TRANSPORT', 55.4],
    [13, 'Christmas dinner out', 'EATING_OUT', 71.2],
    [19, 'Train to York', 'TRANSPORT', 92.6],
    [22, 'Panto tickets', 'ENTERTAINMENT', 56],
    [20, 'Pizza Hut', 'GENERAL', 18.9],
    [8, 'Pizza Hut', 'GENERAL', 24.1],
    [6, 'Parking', 'GENERAL', 3]
  ],
  [
    ...regularPayments(96.4),
    ...foodShops([64.2, 58.75, 23.1], 5),
    [12, 'Amazon Prime', 'SUBSCRIPTIONS', 95, { frequency: 'ANNUALLY' }],
    [3, 'Nando’s', 'EATING_OUT', 38.5],
    [14, 'Costa', 'EATING_OUT', 7.85],
    [6, 'Shell', 'TRANSPORT', 55.02],
    [8, 'Train to York', 'TRANSPORT', 46.3],
    [2, 'Zara', 'SHOPPING', 42],
    [12, 'Zara refund', 'SHOPPING', 18, { type: 'INCOME' }],
    [10, 'Mum’s birthday', 'GIFTS', 35],
    [10, 'Cinema', 'ENTERTAINMENT', 24],
    [7, 'Boots', 'PERSONAL_CARE', 12.6],
    [14, 'Pizza Hut', 'GENERAL', 21.4],
    [13, 'Parking', 'GENERAL', 2.5],
    [13, 'Corner shop', 'GENERAL', 9.2]
  ]
];

// What the design scenario's debts take each cycle
const DEBT_ROWS: PaidRow[] = [
  [14, 'Credit card', 'FINANCES', 150, MONTHLY],
  [25, 'Car finance', 'FINANCES', 245, MONTHLY],
  [27, 'Family loan', 'FINANCES', 100, MONTHLY]
];

// Six pay cycles of payments, newest first, up to today
const demoPayCycles = (
  payday: ReturnType<typeof demoPayday>,
  extra: PaidRow[] = []
): FakePayCycle[] => {
  const today = startOfToday();
  const starts = getPaydays(
    { frequency: 'MONTHLY', ...payday },
    { holidays: new Set(), from: addDays(today, -200), to: today }
  )
    .filter(payday => payday <= today)
    .slice(-SPENDING_CYCLES.length);
  return SPENDING_CYCLES.map((rows, cycle): FakePayCycle => {
    const next = starts.at(cycle + 1);
    return {
      start: apiDate(toIsoDate(starts[cycle])),
      end: next ? apiDate(toIsoDate(addDays(next, -1))) : null,
      recordedFrom: null,
      payments: [...rows, ...extra]
        .filter(([day]) => addDays(starts[cycle], day) <= (next ? addDays(next, -1) : today))
        .map(([day, name, category, amount, more], index) => ({
          id: `paid-${cycle}-${index}`,
          kind: 'PAID',
          recurringPaymentId: more?.frequency ? name : null,
          name,
          category,
          type: 'EXPENSE',
          date: apiDate(toIsoDate(addDays(starts[cycle], day))),
          amount,
          estimated: false,
          frequency: null,
          iconUrl: null,
          account: null,
          paysInto: null,
          ...more
        }))
    };
  }).toReversed();
};

// Spotify went by unpaid yesterday; home insurance renews in five weeks with a note about it
const demoReminderPayments = () => [
  mockPayment({
    id: 'spotify',
    name: 'Spotify',
    amount: 20,
    category: 'SUBSCRIPTIONS',
    dueInDays: -1
  }),
  mockPayment({ id: 'energy', name: 'Energy', amount: 120, category: 'BILLS', dueInDays: 1 }),
  mockPayment({
    id: 'home-insurance',
    name: 'Home insurance',
    amount: 612,
    category: 'FINANCES',
    frequency: 'ANNUALLY',
    dueInDays: 36
  }),
  mockPayment({
    id: 'prescription',
    name: 'Prescription',
    amount: 114.5,
    category: 'PERSONAL_CARE',
    frequency: 'BIANNUALLY',
    dueInDays: 25
  }),
  mockPayment({
    id: 'phone',
    name: 'Phone contract',
    amount: 32,
    category: 'BILLS',
    dueInDays: 12,
    renewInDays: 109
  })
];

const demoDatedNotes = () =>
  [
    {
      id: 'note-quotes',
      body: 'Home insurance quotes. Get three quotes before renewing.',
      color: 'AMBER',
      date: fromToday(36),
      remind: [30, 7],
      repeat: 'YEARLY' as const,
      payment: 'home-insurance'
    },
    {
      id: 'note-prescription',
      body: 'Book the prescription review with the GP before the next prepayment certificate.',
      color: 'GREEN',
      date: null,
      remind: [14],
      repeat: 'WITH_PAYMENT' as const,
      payment: 'prescription'
    },
    {
      id: 'note-mot',
      body: 'Car MOT and service at the garage on the high street. Ask them to check the tyres and the brake pads while it’s in.',
      color: 'BLUE',
      date: fromToday(20),
      remind: [14],
      repeat: 'YEARLY' as const,
      payment: null
    }
  ].map(note => ({
    ...note,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));

/*
 * Its last few monthly payments, newest first, from before this cycle so they can't be undone,
 * with the interest each one paid as the API works it out
 */
const pastPayments = ({
  amount,
  dueInDays,
  debt: { balance, apr },
  count
}: {
  amount: number;
  dueInDays: number;
  debt: { balance: number; apr: number };
  count: number;
}) => {
  let after = balance;
  return Array.from({ length: count }, (_, i) => i + 1).map(monthsAgo => {
    const before = (after + amount) / (1 + apr / 100 / 12);
    const interest = roundPence(before * (apr / 100 / 12));
    const record = {
      ...fakeRecord('PAID', {
        dates: [fromToday(dueInDays - monthsAgo * 30)],
        balanceChange: -amount,
        debt: {
          interest,
          reduction: roundPence(amount - interest),
          balanceAfter: roundPence(after)
        }
      }),
      open: false
    };
    after = before;
    return record;
  });
};

// The many scenario's lists. Twelve of the bills fall due in the next three days, so the
// before payday tabs page too.
const MANY_BILLS: [string, number, string][] = [
  ['Gym', 35, 'PERSONAL_CARE'],
  ['Phone', 22, 'BILLS'],
  ['Broadband', 30, 'BILLS'],
  ['Council tax', 160, 'BILLS'],
  ['Gas', 64, 'BILLS'],
  ['Electricity', 71, 'BILLS'],
  ['Car insurance', 48, 'TRANSPORT'],
  ['Home insurance', 19, 'BILLS'],
  ['Pet insurance', 26, 'FAMILY'],
  ['Disney+', 8, 'SUBSCRIPTIONS'],
  ['Apple Music', 11, 'SUBSCRIPTIONS'],
  ['iCloud', 3, 'SUBSCRIPTIONS'],
  ['YouTube Premium', 13, 'SUBSCRIPTIONS'],
  ['Audible', 8, 'SUBSCRIPTIONS'],
  ['Window cleaner', 15, 'BILLS'],
  ['Childcare', 420, 'FAMILY'],
  ['Pension top-up', 100, 'SAVINGS'],
  ['Rainy day pot', 50, 'SAVINGS'],
  ['Charity', 10, 'GENERAL'],
  ['Train pass', 120, 'TRANSPORT'],
  ['Parking permit', 9, 'TRANSPORT'],
  ['Veg box', 24, 'GROCERIES'],
  ['Newspaper', 12, 'SUBSCRIPTIONS'],
  ['Cloud backup', 6, 'SUBSCRIPTIONS'],
  ['Dentist plan', 17, 'PERSONAL_CARE'],
  ['Football club', 20, 'ENTERTAINMENT']
];

const demoManyBills = () =>
  MANY_BILLS.map(([name, amount, category], i) =>
    mockPayment({
      id: `many-bill-${i}`,
      name,
      amount,
      category: category as FakeRecurringPayment['category'],
      dueInDays: i < 12 ? i % 3 : 8 + i
    })
  );

const MANY_DEBTS: [string, number, number, number, number][] = [
  ['Overdraft', 50, 350, 600, 39.9],
  ['Store card', 40, 420, 900, 29.9],
  ['Travel card', 75, 1150, 2000, 21.9],
  ['Personal loan', 210, 4200, 7500, 8.9],
  ['Laptop finance', 50, 600, 1200, 0],
  ['Sofa finance', 65, 780, 1400, 0],
  ['Phone contract', 40, 540, 960, 0],
  ['Klarna', 60, 180, 360, 0],
  ['Braces finance', 75, 900, 1800, 0]
];

const demoManyDebts = () =>
  MANY_DEBTS.map(([name, amount, balance, startingBalance, apr], i) =>
    mockPayment({
      id: `many-debt-${i}`,
      name,
      amount,
      category: 'FINANCES',
      dueInDays: 10 + i,
      debt: { balance, startingBalance, apr }
    })
  );

const MANY_ONE_OFFS: [string, number][] = [
  ['Concert tickets', 85],
  ['Car service', 180],
  ['Wedding gift', 60],
  ['New tyres', 240],
  ['Course fee', 150],
  ['Boiler repair', 120],
  ['School trip', 45],
  ['Glasses', 130],
  ['Train to Leeds', 64],
  ['Hairdresser', 40],
  ['Festival ticket', 210],
  ['Vet visit', 75]
];

// Two more after the next payday, whatever today is: one that counts now and one that doesn't yet
const demoManyOneOffs = (): FakeOneOffPayment[] => [
  ...MANY_ONE_OFFS.map(([name, amount], i): FakeOneOffPayment => ({
    id: `many-one-off-${i}`,
    name,
    amount,
    dueDate: fromToday(4 + i * 3),
    type: 'EXPENSE',
    category: 'GENERAL'
  })),
  {
    id: 'many-one-off-gift',
    name: 'Anniversary present for Mum and Dad',
    amount: 150,
    dueDate: fromToday(45),
    type: 'EXPENSE',
    category: 'GIFTS'
  },
  {
    id: 'many-one-off-refund',
    name: 'Tax refund',
    amount: 320,
    dueDate: fromToday(50),
    type: 'INCOME',
    category: 'GENERAL'
  }
];

const demoDebts = () => [
  // Its fixed rate ends in two months, inside its 3 month reminder
  mockPayment({
    id: 'mortgage',
    name: 'Mortgage',
    category: 'FINANCES',
    amount: 750,
    dueInDays: 20,
    debt: { balance: 148200, startingBalance: 165000, apr: 4.29, rateEndsInDays: 60 }
  }),
  mockPayment({
    id: 'credit-card',
    name: 'Credit card',
    category: 'FINANCES',
    amount: 150,
    dueInDays: 13,
    debt: {
      balance: 2340,
      startingBalance: 3500,
      apr: 24.9
    },
    paid: 18
  }),
  mockPayment({
    id: 'car-finance',
    name: 'Car finance',
    category: 'FINANCES',
    amount: 245,
    dueInDays: 24,
    debt: {
      balance: 6860,
      startingBalance: 12000,
      apr: 6.9
    }
  }),
  mockPayment({
    id: 'family-loan',
    name: 'Family loan',
    category: 'FINANCES',
    amount: 100,
    dueInDays: 30,
    debt: {
      balance: 800,
      startingBalance: 1500,
      apr: 0
    }
  })
];

export const createMockClient = () => {
  const scenario = new URLSearchParams(window.location.search).get('mock');
  const api = createFakeApi({ budget: scenario === 'setup' ? null : demoBudget(scenario) });

  if (scenario !== 'signedout') {
    useAuthStore.setState({
      session: { token: 'test-token', userId: DEFAULT_USER.id, expiresAt: Date.now() + 86_400_000 },
      endReason: null
    });
  }

  return createApolloClient({ terminatingLink: api.link });
};
