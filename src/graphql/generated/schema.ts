export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  /** A calendar day as YYYY-MM-DD, with no time or time zone */
  Date: { input: string; output: string };
  /** A moment in time as an ISO 8601 timestamp in UTC, like 2026-06-30T09:15:00.000Z */
  DateTime: { input: string; output: string };
};

/**
 * A bank account in a budget: one to spend from, or savings. Balances are typed in, never linked
 * to a bank.
 */
export type Account = {
  __typename: 'Account';
  balance: Scalars['Float']['output'];
  /** When the balance was last typed in */
  balanceUpdatedAt: Scalars['DateTime']['output'];
  /** Part of free to spend. Where pay lands always counts; other accounts can be switched in or out. */
  counts: Scalars['Boolean']['output'];
  /** What moved its balance since its history started, newest first: up to 200 */
  history: Array<AccountChange>;
  /** The years it has changes in, newest first, for paging through its history by year */
  historyYears: Array<Scalars['Int']['output']>;
  /** A logo shown in place of its letter: a link to an image. Null: the letter. */
  iconUrl: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  /** Savings only. None for an account that isn't savings or has no rate. */
  interest: Maybe<AccountInterest>;
  kind: AccountKind;
  name: Scalars['String']['output'];
  /** Where pay lands: one spending account per budget. Payments that don't name an account use it. */
  paidInto: Scalars['Boolean']['output'];
  /** What it's for, e.g. "Holiday fund" */
  purpose: Maybe<Scalars['String']['output']>;
};

/**
 * A bank account in a budget: one to spend from, or savings. Balances are typed in, never linked
 * to a bank.
 */
export type AccountHistoryArgs = {
  year?: InputMaybe<Scalars['Int']['input']>;
};

export type AccountBalanceInput = {
  accountId: Scalars['ID']['input'];
  balance: Scalars['Float']['input'];
};

/**
 * Something that moved an account's balance: its opening balance, one typed in, interest added,
 * a payment out of or into it, or money moved between accounts
 */
export type AccountChange = {
  __typename: 'AccountChange';
  /**
   * The balance afterwards. Exact for OPENING and BALANCE_SET; the rest is worked back from
   * today's balance and the balances typed in.
   */
  balanceAfter: Scalars['Float']['output'];
  /** How far it moved the balance: negative for money out; the whole balance for OPENING */
  change: Scalars['Float']['output'];
  /** The day it happened */
  date: Scalars['Date']['output'];
  id: Scalars['ID']['output'];
  kind: AccountChangeKind;
  /** The payment's name for PAYMENT; the other account for MOVE_IN and MOVE_OUT */
  name: Maybe<Scalars['String']['output']>;
};

export type AccountChangeKind =
  'BALANCE_SET' | 'INTEREST' | 'MOVE_IN' | 'MOVE_OUT' | 'OPENING' | 'PAYMENT';

/**
 * A savings account's interest. With a frequency it's worked out each day and each payment is
 * checked before it's added; without one the rate is shown only.
 */
export type AccountInterest = {
  __typename: 'AccountInterest';
  /**
   * Interest built up since it was last paid, unrounded, worked out on each day's closing
   * balance up to the start of accruedTo. The app adds the days since at the balance it has now.
   */
  accrued: Scalars['Float']['output'];
  accruedTo: Maybe<Scalars['Date']['output']>;
  /**
   * Payments the app added since the balance was last typed in, oldest first, to check against
   * the bank
   */
  added: Array<InterestAdded>;
  /** The day of the month a monthly payment lands on */
  day: Maybe<Scalars['Int']['output']>;
  frequency: Maybe<InterestFrequency>;
  /** When it's next paid. None once a fixed-term account has matured. */
  nextDate: Maybe<Scalars['Date']['output']>;
  /** AER, as a percentage */
  rate: Scalars['Float']['output'];
};

/**
 * MONTHLY needs day (1 to 31); the others need nextDate, after today. A monthly payment's
 * nextDate is worked out from its day. pending is what the bank says is built up and not paid
 * yet: interest carries on from it, from today. Without it a new schedule counts from the last
 * payment and a changed one keeps what's built up.
 */
export type AccountInterestInput = {
  day?: InputMaybe<Scalars['Int']['input']>;
  frequency?: InputMaybe<InterestFrequency>;
  nextDate?: InputMaybe<Scalars['String']['input']>;
  pending?: InputMaybe<Scalars['Float']['input']>;
  rate: Scalars['Float']['input'];
};

export type AccountKind = 'SAVINGS' | 'SPENDING';

/** The account, and its budget for the bank balance it makes up */
export type AccountResponse = {
  __typename: 'AccountResponse';
  account: Maybe<Account>;
  budget: Maybe<Budget>;
  success: Scalars['Boolean']['output'];
};

/** Payments due from payday to today that have already gone out */
export type AlreadyPaidInput = {
  oneOffPaymentIds: Array<Scalars['ID']['input']>;
  recurringPaymentIds: Array<Scalars['ID']['input']>;
};

export type AssignPaymentAccountsInput = {
  budgetId: Scalars['ID']['input'];
  payments: Array<PaymentAccountInput>;
};

export type AuthData = {
  __typename: 'AuthData';
  /** The access token, sent as Authorization: Bearer <token> */
  token: Scalars['String']['output'];
  /** Hours until the access token runs out (a fraction: 0.25 is 15 minutes) */
  tokenExpiration: Scalars['Float']['output'];
  user: User;
};

export type BankHolidayRegion = 'ENGLAND_AND_WALES' | 'NORTHERN_IRELAND' | 'SCOTLAND';

export type Budget = {
  __typename: 'Budget';
  /** Where pay lands first, then the other spending accounts, then savings, each oldest first */
  accounts: Array<Account>;
  /** The bank balance on the dashboard: the accounts that count in free to spend, added up */
  bankBalance: Scalars['Float']['output'];
  calendarFeed: CalendarFeed;
  /** The payday the current cycle was started on */
  cycleStartedOn: Maybe<Scalars['Date']['output']>;
  id: Scalars['ID']['output'];
  monthlyIncome: Scalars['Float']['output'];
  /**
   * When a payment that falls on a weekend or bank holiday goes out, unless it has its own
   * choice. Uses the bank holidays of the payday's region.
   */
  nonWorkingDay: NonWorkingDay;
  notes: Array<Note>;
  oneOffPayments: Array<OneOffPayment>;
  /**
   * The pay cycles there are payments for, newest first, starting with the current one. At most 36,
   * or fewer with a limit.
   */
  payCycles: Array<PayCycle>;
  payday: Maybe<Payday>;
  recurringPayments: Array<RecurringPayment>;
  reminderSettings: ReminderSettings;
  reminderStates: Array<ReminderState>;
};

export type BudgetPayCyclesArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
};

/** An account made with the budget. Payments set up alongside it name it by its key. */
export type BudgetAccountInput = {
  balance: Scalars['Float']['input'];
  counts?: InputMaybe<Scalars['Boolean']['input']>;
  interest?: InputMaybe<AccountInterestInput>;
  key: Scalars['String']['input'];
  kind?: InputMaybe<AccountKind>;
  name: Scalars['String']['input'];
  purpose?: InputMaybe<Scalars['String']['input']>;
};

export type BudgetResponse = {
  __typename: 'BudgetResponse';
  budget: Maybe<Budget>;
  /** The one-off payments the request named, as they are now; empty unless the request named some */
  changedOneOffPayments: Array<OneOffPayment>;
  /**
   * The recurring payments the request named, as they are now, for the app to update just those.
   * Empty for mutations that don't name payments.
   */
  changedRecurringPayments: Array<RecurringPayment>;
  success: Scalars['Boolean']['output'];
};

/** A private address a calendar app checks for the budget's dates: /cal/<token>.ics */
export type CalendarFeed = {
  __typename: 'CalendarFeed';
  debtFree: Scalars['Boolean']['output'];
  notes: Scalars['Boolean']['output'];
  paydays: Scalars['Boolean']['output'];
  payments: Scalars['Boolean']['output'];
  renewals: Scalars['Boolean']['output'];
  /** Amounts in event titles */
  showAmounts: Scalars['Boolean']['output'];
  /** The secret in the address; null while the feed is off */
  token: Maybe<Scalars['String']['output']>;
};

/**
 * A new account, SAVINGS unless kind is given. A spending account counts in free to spend and
 * savings are kept out, unless counts says otherwise. paidInto can only be true, on a spending
 * account: pay lands in it from now on, instead of the account it did, and it always counts.
 */
export type CreateAccountInput = {
  balance: Scalars['Float']['input'];
  budgetId: Scalars['ID']['input'];
  counts?: InputMaybe<Scalars['Boolean']['input']>;
  /** https:// only; blank or null shows the letter again */
  iconUrl?: InputMaybe<Scalars['String']['input']>;
  interest?: InputMaybe<AccountInterestInput>;
  kind?: InputMaybe<AccountKind>;
  name: Scalars['String']['input'];
  paidInto?: InputMaybe<Scalars['Boolean']['input']>;
  purpose?: InputMaybe<Scalars['String']['input']>;
};

/**
 * A new budget for the signed-in user, with its accounts, payments and payday set up alongside
 * it. In its payments, account and paysInto are account keys, "paid-into" being the account pay
 * lands in.
 */
export type CreateBudgetInput = {
  /** The budget's other accounts */
  accounts?: InputMaybe<Array<BudgetAccountInput>>;
  /** The opening balance of the account pay lands in, which is made with the budget */
  bankBalance: Scalars['Float']['input'];
  monthlyIncome: Scalars['Float']['input'];
  oneOffPayments?: InputMaybe<Array<OneOffPaymentInput>>;
  /** Its name; "Current account" when left out */
  paidIntoName?: InputMaybe<Scalars['String']['input']>;
  payday?: InputMaybe<PaydayInput>;
  recurringPayments?: InputMaybe<Array<RecurringPaymentInput>>;
};

export type CreateNoteInput = {
  body: Scalars['String']['input'];
  budgetId: Scalars['ID']['input'];
  color?: InputMaybe<NoteColor>;
  /** YYYY-MM-DD */
  date?: InputMaybe<Scalars['String']['input']>;
  payment?: InputMaybe<Scalars['ID']['input']>;
  remind?: InputMaybe<Array<Scalars['Int']['input']>>;
  repeat?: InputMaybe<NoteRepeat>;
};

export type CreateOneOffPaymentInput = {
  /** An account in the same budget: a spending one for an expense. Null: the one pay lands in. */
  account?: InputMaybe<Scalars['ID']['input']>;
  amount: Scalars['Float']['input'];
  budgetId: Scalars['ID']['input'];
  category: PaymentCategory;
  /**
   * Whether adding it as already paid changes its account's balance, which it does unless this is
   * false: for a balance that already allows for it
   */
  changeBalance?: InputMaybe<Scalars['Boolean']['input']>;
  /** The day it was paid, when it's already paid */
  dueDate: Scalars['String']['input'];
  dueReminder?: InputMaybe<ReminderTimingInput>;
  /** https:// only; blank or null shows the letter again */
  iconUrl?: InputMaybe<Scalars['String']['input']>;
  /**
   * An id for it made by the app, 24 hex characters. Sending the same id again adds nothing more and
   * returns the payment already saved, so a retry can't add or pay it twice.
   */
  id?: InputMaybe<Scalars['ID']['input']>;
  name: Scalars['String']['input'];
  /** Adds it as already paid, rather than still to pay */
  paid?: InputMaybe<Scalars['Boolean']['input']>;
  type: PaymentType;
};

export type CreateOneOffPaymentResponse = {
  __typename: 'CreateOneOffPaymentResponse';
  /** With the balances as they are now, which adding it as already paid can change */
  budget: Budget;
  oneOffPayment: OneOffPayment;
  success: Scalars['Boolean']['output'];
};

export type CreateRecurringPaymentInput = {
  /** An account in the same budget: a spending one for an expense. Null: the one pay lands in. */
  account?: InputMaybe<Scalars['ID']['input']>;
  amount: Scalars['Float']['input'];
  budgetId: Scalars['ID']['input'];
  category: PaymentCategory;
  debt?: InputMaybe<DebtInput>;
  dueReminder?: InputMaybe<ReminderTimingInput>;
  firstPaymentDate: Scalars['String']['input'];
  frequency: PaymentFrequency;
  /** https:// only; blank or null shows the letter again */
  iconUrl?: InputMaybe<Scalars['String']['input']>;
  lastPaymentDate?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  /** Null follows the budget's nonWorkingDay */
  nonWorkingDay?: InputMaybe<NonWorkingDay>;
  /** Another account in the same budget; on an update, null stops it */
  paysInto?: InputMaybe<Scalars['ID']['input']>;
  renewalDate?: InputMaybe<Scalars['String']['input']>;
  renewalReminder?: InputMaybe<ReminderTimingInput>;
  type: PaymentType;
};

/**
 * A loan or card a recurring payment pays off. Marking a payment paid takes the period's interest
 * (estimated from the APR) onto the balance, then the payment off it.
 */
export type Debt = {
  __typename: 'Debt';
  /**
   * Interest built up since the last payment, unrounded, worked out on each day's closing balance
   * up to the start of accruedTo. It's added when the next payment is marked paid.
   */
  accrued: Scalars['Float']['output'];
  accruedTo: Maybe<Scalars['Date']['output']>;
  /** Yearly interest rate as a percentage, e.g. 24.9 */
  apr: Scalars['Float']['output'];
  /** What's left to pay */
  balance: Scalars['Float']['output'];
  /** When the balance was last set by hand, e.g. from a statement */
  balanceUpdatedAt: Maybe<Scalars['DateTime']['output']>;
  /** How much less it owes since payday, from payments marked paid and overpayments */
  paidOffThisCycle: Scalars['Float']['output'];
  /** When a fixed or offer rate ends, e.g. a mortgage fix. Its reminder is renewalReminder. */
  rateEndsOn: Maybe<Scalars['Date']['output']>;
  /** What was borrowed, if known */
  startingBalance: Maybe<Scalars['Float']['output']>;
};

/** Tracks a payment as a debt. On an update, null stops tracking it. */
export type DebtInput = {
  apr: Scalars['Float']['input'];
  balance: Scalars['Float']['input'];
  /**
   * When the rate ends, YYYY-MM-DD. On an update, left out keeps it and null clears it. Setting it
   * lets renewalReminder be 3 months (90 days) before.
   */
  rateEndsOn?: InputMaybe<Scalars['String']['input']>;
  startingBalance?: InputMaybe<Scalars['Float']['input']>;
};

export type DeleteOneOffPaymentsResponse = {
  __typename: 'DeleteOneOffPaymentsResponse';
  /**
   * How far this moved the budget's balances: what paying the deleted ones did is put back, unless
   * the balance has been typed in since
   */
  balanceChange: Scalars['Float']['output'];
  /** With the balances as they are now */
  budget: Budget;
  deletedCount: Scalars['Int']['output'];
  ids: Array<Scalars['ID']['output']>;
  success: Scalars['Boolean']['output'];
};

export type DeleteRecurringPaymentsResponse = {
  __typename: 'DeleteRecurringPaymentsResponse';
  /**
   * The notes that were about the deleted payments, as they are now: no longer linked, and one that
   * followed its payment's dates keeps the next one
   */
  changedNotes: Array<Note>;
  deletedCount: Scalars['Int']['output'];
  ids: Array<Scalars['ID']['output']>;
  success: Scalars['Boolean']['output'];
};

/** What a delete answers, whether it removed one record or several */
export type DeleteResponse = {
  __typename: 'DeleteResponse';
  deletedCount: Scalars['Int']['output'];
  ids: Array<Scalars['ID']['output']>;
  success: Scalars['Boolean']['output'];
};

export type InterestAdded = {
  __typename: 'InterestAdded';
  amount: Scalars['Float']['output'];
  balanceAfter: Scalars['Float']['output'];
  date: Scalars['Date']['output'];
};

export type InterestFrequency = 'MATURITY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

export type LeftOverOutcome = 'DUE' | 'PAID' | 'SKIPPED';

/** A recurring payment with dates left over from the last cycle, and what happened to them */
export type LeftOverPaymentInput = {
  outcome: LeftOverOutcome;
  recurringPaymentId: Scalars['ID']['input'];
};

export type LogDebtOverpaymentInput = {
  /** Paid on top of the usual payments; no more than is left to pay */
  amount: Scalars['Float']['input'];
  /**
   * The debt's balance as the app has it. If it's changed since, nothing is paid, so sending the
   * same request twice pays once.
   */
  balance: Scalars['Float']['input'];
  budgetId: Scalars['ID']['input'];
  /** The recurring payment tracked as a debt */
  recurringPaymentId: Scalars['ID']['input'];
};

export type LogDebtOverpaymentResponse = {
  __typename: 'LogDebtOverpaymentResponse';
  budget: Maybe<Budget>;
  /**
   * The recurring payments the request named, as they are now, for the app to update just those.
   * Empty for mutations that don't name payments.
   */
  changedRecurringPayments: Array<RecurringPayment>;
  /** The record of the overpayment just made, which undoDebtOverpayment takes back */
  recordId: Maybe<Scalars['ID']['output']>;
  success: Scalars['Boolean']['output'];
};

export type MarkPaymentsPaidInput = {
  budgetId: Scalars['ID']['input'];
  /** Marked paid; they stay until the next payday, so paying can be undone */
  oneOffPaymentIds: Array<Scalars['ID']['input']>;
  /** Each has the date given paid, if it hasn't been already, and moves on to the date after */
  recurringPayments?: InputMaybe<Array<PayRecurringPaymentInput>>;
};

export type MarkPaymentsUnpaidInput = {
  budgetId: Scalars['ID']['input'];
  /** Paid this cycle, made unpaid again */
  oneOffPaymentIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  /** Each has the pay or skip given undone, if it hasn't been already */
  recurringPayments: Array<UndoRecurringPaymentInput>;
};

export type Mutation = {
  __typename: 'Mutation';
  /** Which account each of several recurring payments goes out of or into */
  assignPaymentAccounts: BudgetResponse;
  batchDeleteOneOffPayments: DeleteOneOffPaymentsResponse;
  batchDeleteRecurringPayments: DeleteRecurringPaymentsResponse;
  /**
   * Adds savings interest that's come since the app was last opened, each on its own date. Safe
   * to call more than once: what's been added isn't added again.
   */
  catchUpInterest: BudgetResponse;
  /** Change the signed-in user's password; the current one has to be right */
  changePassword: UserResponse;
  createAccount: AccountResponse;
  createBudget: BudgetResponse;
  createNote: NoteResponse;
  createOneOffPayment: CreateOneOffPaymentResponse;
  createRecurringPayment: RecurringPaymentResponse;
  /** Never the account pay lands in. Payments that used it use that one instead. */
  deleteAccount: AccountResponse;
  /** Delete the signed-in user and everything on their budget */
  deleteCurrentUser: UserResponse;
  deleteNote: DeleteResponse;
  /** Pays extra off a debt: it comes off the debt's balance and off the bank balance */
  logDebtOverpayment: LogDebtOverpaymentResponse;
  /** Signs in and sets the httpOnly refresh cookie */
  login: AuthData;
  /** Ends this device's session and clears its cookie */
  logout: SuccessResponse;
  /** Ends every device's session, this one included, and clears this device's cookie */
  logoutEverywhere: SuccessResponse;
  /**
   * Takes the payments off (or adds income to) the bank balance: recurring ones have their next
   * date paid and one-offs are marked paid
   */
  markPaymentsPaid: BudgetResponse;
  /**
   * Undoes the pay or skip given on each recurring payment (its latest this cycle), bringing its
   * dates back, and makes paid one-offs unpaid. Whatever paying did to the bank balance and debts
   * is put back.
   */
  markPaymentsUnpaid: BudgetResponse;
  /** Record that the signed-in user has been offered the first-time tour */
  markTourSeen: UserResponse;
  /**
   * Swaps the refresh cookie for a new access token and a new cookie; UNAUTHENTICATED when there
   * is none
   */
  refreshSession: AuthData;
  /** Makes a new user and signs them in; their budget is made afterwards with createBudget */
  registerAndLogin: AuthData;
  /**
   * Emails a link to reset the password. Succeeds whether or not the address has an account, and
   * only the latest link works.
   */
  requestPasswordReset: SuccessResponse;
  /** A new address for the feed; the old one stops working */
  resetCalendarFeed: BudgetResponse;
  /**
   * Sets a new password with the token from the reset link, and signs in here; every other device is
   * signed out
   */
  resetPassword: AuthData;
  /** Moves one payday to another day, or puts it back */
  setPaydayOverride: PaydayResponse;
  /**
   * Leaves recurring payments' dates unpaid without touching the balance: the date given, or
   * every one from it before until
   */
  skipRecurringPayments: BudgetResponse;
  startPaydayCycle: BudgetResponse;
  /** Takes back an overpayment from this cycle, putting it back on the debt and the bank balance */
  undoDebtOverpayment: BudgetResponse;
  updateAccount: AccountResponse;
  /** Balances typed in together, e.g. the dashboard's bank balance across several accounts */
  updateAccountBalances: BudgetResponse;
  updateBudget: BudgetResponse;
  updateCalendarFeed: BudgetResponse;
  /** Change the signed-in user's name and email */
  updateCurrentUser: UserResponse;
  updateNote: NoteResponse;
  updateOneOffPayment: UpdateOneOffPaymentResponse;
  /**
   * Changes the category of payments already paid, by PaidPayment id, from any pay cycle. A
   * recurring payment has one category, so this changes it on the payment and all it's paid. So
   * does a one-off that payday hasn't cleared away yet.
   */
  updatePaidCategory: BudgetResponse;
  /** Changes the schedule from the next payday; the current cycle keeps its start */
  updatePayday: PaydayResponse;
  /** Save the signed-in user's theme and accent; whatever is left out stays as it is */
  updatePreferences: UserResponse;
  updateRecurringPayment: RecurringPaymentResponse;
  updateReminderSettings: BudgetResponse;
  /** Marks reminders read, clears them, puts them away until a day, or brings them back */
  updateReminders: ReminderStatesResponse;
};

export type MutationAssignPaymentAccountsArgs = {
  input: AssignPaymentAccountsInput;
};

export type MutationBatchDeleteOneOffPaymentsArgs = {
  ids: Array<Scalars['ID']['input']>;
};

export type MutationBatchDeleteRecurringPaymentsArgs = {
  ids: Array<Scalars['ID']['input']>;
};

export type MutationCatchUpInterestArgs = {
  budgetId: Scalars['ID']['input'];
};

export type MutationChangePasswordArgs = {
  currentPassword: Scalars['String']['input'];
  newPassword: Scalars['String']['input'];
};

export type MutationCreateAccountArgs = {
  input: CreateAccountInput;
};

export type MutationCreateBudgetArgs = {
  input: CreateBudgetInput;
};

export type MutationCreateNoteArgs = {
  input: CreateNoteInput;
};

export type MutationCreateOneOffPaymentArgs = {
  input: CreateOneOffPaymentInput;
};

export type MutationCreateRecurringPaymentArgs = {
  input: CreateRecurringPaymentInput;
};

export type MutationDeleteAccountArgs = {
  id: Scalars['ID']['input'];
};

export type MutationDeleteCurrentUserArgs = {
  currentPassword?: InputMaybe<Scalars['String']['input']>;
};

export type MutationDeleteNoteArgs = {
  id: Scalars['ID']['input'];
};

export type MutationLogDebtOverpaymentArgs = {
  input: LogDebtOverpaymentInput;
};

export type MutationLoginArgs = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type MutationMarkPaymentsPaidArgs = {
  input: MarkPaymentsPaidInput;
};

export type MutationMarkPaymentsUnpaidArgs = {
  input: MarkPaymentsUnpaidInput;
};

export type MutationRegisterAndLoginArgs = {
  input: RegisterInput;
};

export type MutationRequestPasswordResetArgs = {
  email: Scalars['String']['input'];
};

export type MutationResetCalendarFeedArgs = {
  budgetId: Scalars['ID']['input'];
};

export type MutationResetPasswordArgs = {
  password: Scalars['String']['input'];
  token: Scalars['String']['input'];
};

export type MutationSetPaydayOverrideArgs = {
  date?: InputMaybe<Scalars['String']['input']>;
  for: Scalars['String']['input'];
  id: Scalars['ID']['input'];
};

export type MutationSkipRecurringPaymentsArgs = {
  input: SkipRecurringPaymentsInput;
};

export type MutationStartPaydayCycleArgs = {
  input: StartPaydayCycleInput;
};

export type MutationUndoDebtOverpaymentArgs = {
  input: UndoDebtOverpaymentInput;
};

export type MutationUpdateAccountArgs = {
  id: Scalars['ID']['input'];
  input: UpdateAccountInput;
};

export type MutationUpdateAccountBalancesArgs = {
  input: UpdateAccountBalancesInput;
};

export type MutationUpdateBudgetArgs = {
  id: Scalars['ID']['input'];
  input: UpdateBudgetInput;
};

export type MutationUpdateCalendarFeedArgs = {
  input: UpdateCalendarFeedInput;
};

export type MutationUpdateCurrentUserArgs = {
  currentPassword?: InputMaybe<Scalars['String']['input']>;
  input: UserDetailsInput;
};

export type MutationUpdateNoteArgs = {
  id: Scalars['ID']['input'];
  input: UpdateNoteInput;
};

export type MutationUpdateOneOffPaymentArgs = {
  id: Scalars['ID']['input'];
  input: UpdateOneOffPaymentInput;
};

export type MutationUpdatePaidCategoryArgs = {
  category: PaymentCategory;
  ids: Array<Scalars['ID']['input']>;
};

export type MutationUpdatePaydayArgs = {
  id: Scalars['ID']['input'];
  input: PaydayInput;
};

export type MutationUpdatePreferencesArgs = {
  accent?: InputMaybe<Scalars['String']['input']>;
  theme?: InputMaybe<ThemePreference>;
};

export type MutationUpdateRecurringPaymentArgs = {
  id: Scalars['ID']['input'];
  input: UpdateRecurringPaymentInput;
};

export type MutationUpdateReminderSettingsArgs = {
  input: UpdateReminderSettingsInput;
};

export type MutationUpdateRemindersArgs = {
  input: UpdateRemindersInput;
};

export type NonWorkingDay = 'BEFORE' | 'NEXT' | 'ON_DAY';

export type Note = {
  __typename: 'Note';
  body: Scalars['String']['output'];
  color: NoteColor;
  createdAt: Scalars['DateTime']['output'];
  /** A day the note is about, e.g. an MOT */
  date: Maybe<Scalars['Date']['output']>;
  id: Scalars['ID']['output'];
  /** The recurring payment it's about, on the same budget */
  payment: Maybe<Scalars['ID']['output']>;
  /** Days before the date to remind, e.g. [30, 7]: 0, 1, 7, 14 or 30. Only used with a date. */
  remind: Array<Scalars['Int']['output']>;
  /**
   * How often the date comes round. WITH_PAYMENT follows the linked payment's dates instead of
   * the note's own.
   */
  repeat: NoteRepeat;
  updatedAt: Scalars['DateTime']['output'];
};

export type NoteColor = 'AMBER' | 'BLUE' | 'GREEN' | 'ROSE' | 'VIOLET';

export type NoteRepeat =
  'BIANNUALLY' | 'MONTHLY' | 'NONE' | 'QUARTERLY' | 'WITH_PAYMENT' | 'YEARLY';

export type NoteResponse = {
  __typename: 'NoteResponse';
  note: Maybe<Note>;
  success: Scalars['Boolean']['output'];
};

export type OneOffPayment = {
  __typename: 'OneOffPayment';
  /** The account it goes out of, or comes into. Null: the one pay lands in. */
  account: Maybe<Scalars['ID']['output']>;
  amount: Scalars['Float']['output'];
  /**
   * What marking it paid did to its account's balance: negative for money out, 0 when the balance
   * already allowed for it. Null while it's unpaid.
   */
  balanceChange: Maybe<Scalars['Float']['output']>;
  category: PaymentCategory;
  dueDate: Scalars['Date']['output'];
  /** When the reminder before it's due goes off */
  dueReminder: ReminderTiming;
  /** A logo shown in place of its letter: a link to an image. Null: the letter. */
  iconUrl: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  /**
   * The account balanceChange went on, which stays the same if where pay lands moves. Null while
   * it's unpaid, or when marking it paid changed no balance.
   */
  paidAccount: Maybe<Scalars['ID']['output']>;
  /**
   * When it was marked paid. A paid one-off stays until the next payday, so it can be undone with
   * markPaymentsUnpaid; payday clears it away.
   */
  paidAt: Maybe<Scalars['DateTime']['output']>;
  type: PaymentType;
};

/** A one-off payment created alongside its budget, so it has no budgetId yet */
export type OneOffPaymentInput = {
  /** An account in the same budget: a spending one for an expense. Null: the one pay lands in. */
  account?: InputMaybe<Scalars['ID']['input']>;
  amount: Scalars['Float']['input'];
  category: PaymentCategory;
  dueDate: Scalars['String']['input'];
  dueReminder?: InputMaybe<ReminderTimingInput>;
  name: Scalars['String']['input'];
  type: PaymentType;
};

/**
 * One date of a payment that was marked paid, or an overpayment. It keeps the name and type the
 * payment had then.
 */
export type PaidPayment = {
  __typename: 'PaidPayment';
  /** The account it went out of or came into. Null when that's not known: the one pay lands in. */
  account: Maybe<Scalars['ID']['output']>;
  /** Null when it wasn't recorded, on some one-offs from before 2027 */
  amount: Maybe<Scalars['Float']['output']>;
  /**
   * The payment's category now, so changing that changes its past ones too. What it was then, once
   * the payment is gone or has changed between income and expense.
   */
  category: PaymentCategory;
  /** The day it went out: its date, or the day it was marked paid when that was earlier */
  date: Scalars['Date']['output'];
  /** The amount is the payment's amount today, as what was paid wasn't recorded */
  estimated: Scalars['Boolean']['output'];
  /** How often the payment repeats now; null for a one-off */
  frequency: Maybe<PaymentFrequency>;
  iconUrl: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  /** Whether that account was kept out of free to spend, when it's been deleted since */
  keptOut: Scalars['Boolean']['output'];
  /** PAID or OVERPAYMENT */
  kind: PaymentRecordKind;
  name: Scalars['String']['output'];
  /** The account it moved money into, which may have been deleted since */
  paysInto: Maybe<Scalars['ID']['output']>;
  /** Null for a one-off. The payment may have been deleted since. */
  recurringPaymentId: Maybe<Scalars['ID']['output']>;
  type: PaymentType;
};

export type PasswordResetTokenCheck = {
  __typename: 'PasswordResetTokenCheck';
  /** The address the link was sent to, for the reset page to show; null when the link is not valid */
  email: Maybe<Scalars['String']['output']>;
  valid: Scalars['Boolean']['output'];
};

/** From one payday to the day before the next, and what was paid in between */
export type PayCycle = {
  __typename: 'PayCycle';
  /** Its last day, before the next payday; null while it's the current cycle */
  end: Maybe<Scalars['Date']['output']>;
  /** What went out and came in, newest first */
  payments: Array<PaidPayment>;
  /**
   * The first payment recorded, on the cycle the history starts in, which may only be part of one.
   * Null on the rest.
   */
  recordedFrom: Maybe<Scalars['Date']['output']>;
  /** The payday it started on */
  start: Scalars['Date']['output'];
};

export type PayFrequency =
  'ANNUAL' | 'BIANNUAL' | 'FORTNIGHTLY' | 'FOUR_WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'WEEKLY';

/** A recurring payment to mark paid, and the date being paid */
export type PayRecurringPaymentInput = {
  /**
   * The date being paid, as YYYY-MM-DD: the payment's nextDueDate as the app last read it. That's
   * the date its schedule gives, not the day it goes out after moving off a weekend or bank
   * holiday. Once that date has been paid or skipped, nothing changes, so sending it again is safe.
   */
  nextDueDate: Scalars['String']['input'];
  recurringPaymentId: Scalars['ID']['input'];
};

export type Payday = {
  __typename: 'Payday';
  /** Whose bank holidays a payday moves back off, along with weekends */
  bankHolidayRegion: Maybe<BankHolidayRegion>;
  /** For SET_DAY: the day of the month, 1 to 31 */
  dayOfMonth: Maybe<Scalars['Int']['output']>;
  /**
   * A payday, YYYY-MM-DD, that pay every few weeks counts from; quarterly and longer count from
   * its month
   */
  firstPayDate: Maybe<Scalars['Date']['output']>;
  frequency: PayFrequency;
  id: Scalars['ID']['output'];
  /** Paydays moved for one date only, soonest first */
  overrides: Array<PaydayOverride>;
  /** Null when the schedule hasn't changed since setup */
  scheduleChange: Maybe<PaydayScheduleChange>;
  type: PaydayType;
  /** For LAST_WEEKDAY and SET_WEEKDAY */
  weekday: Maybe<Weekday>;
};

/** How someone is paid. Set up with the budget, and replaced whole when it changes. */
export type PaydayInput = {
  /** Whose bank holidays a payday moves back off, along with weekends */
  bankHolidayRegion?: InputMaybe<BankHolidayRegion>;
  /** For SET_DAY: the day of the month, 1 to 31 */
  dayOfMonth?: InputMaybe<Scalars['Int']['input']>;
  /**
   * A payday, YYYY-MM-DD, that pay every few weeks counts from; quarterly and longer count from
   * its month
   */
  firstPayDate?: InputMaybe<Scalars['String']['input']>;
  frequency: PayFrequency;
  type: PaydayType;
  /** For LAST_WEEKDAY and SET_WEEKDAY */
  weekday?: InputMaybe<Weekday>;
};

/** One payday moved to another day, for that date only */
export type PaydayOverride = {
  __typename: 'PaydayOverride';
  /** When pay lands instead, YYYY-MM-DD */
  date: Scalars['Date']['output'];
  /** The payday as the schedule gives it, YYYY-MM-DD */
  for: Scalars['String']['output'];
};

export type PaydayResponse = {
  __typename: 'PaydayResponse';
  payday: Maybe<Payday>;
  success: Scalars['Boolean']['output'];
};

/** The last change to the schedule, which gives paydays from that day on */
export type PaydayScheduleChange = {
  __typename: 'PaydayScheduleChange';
  /** The latest payday before the change, which the cycle then carried on from, YYYY-MM-DD */
  lastPayday: Scalars['Date']['output'];
  /** The day it changed, YYYY-MM-DD */
  on: Scalars['Date']['output'];
};

export type PaydayType = 'LAST_DAY' | 'LAST_WEEKDAY' | 'SET_DAY' | 'SET_WEEKDAY';

export type PaymentAccountInput = {
  /** None goes back to the account pay lands in */
  accountId?: InputMaybe<Scalars['ID']['input']>;
  recurringPaymentId: Scalars['ID']['input'];
};

export type PaymentCategory =
  | 'BILLS'
  | 'CHARITY'
  | 'EATING_OUT'
  | 'ENTERTAINMENT'
  | 'EXPENSES'
  | 'FAMILY'
  | 'FINANCES'
  | 'GENERAL'
  | 'GIFTS'
  | 'GROCERIES'
  | 'HOLIDAYS'
  | 'INCOME'
  | 'PERSONAL_CARE'
  | 'SAVINGS'
  | 'SHOPPING'
  | 'SUBSCRIPTIONS'
  | 'TRANSFERS'
  | 'TRANSPORT';

export type PaymentFrequency =
  'ANNUALLY' | 'BIANNUALLY' | 'BIWEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'WEEKLY';

/** Something that happened to a payment */
export type PaymentRecord = {
  __typename: 'PaymentRecord';
  /**
   * The account balanceChange went on. None on records from before accounts, and on ones that
   * moved no money.
   */
  account: Maybe<Scalars['ID']['output']>;
  /** What it did to the bank balance: negative for money out */
  balanceChange: Scalars['Float']['output'];
  createdAt: Scalars['DateTime']['output'];
  /** The due dates it covers; the day it happened for an overpayment or a balance change */
  dates: Array<Scalars['Date']['output']>;
  /** What it did to a debt, when the payment is one */
  debt: Maybe<PaymentRecordDebt>;
  id: Scalars['ID']['output'];
  kind: PaymentRecordKind;
  /**
   * Still in the current cycle, so it can be undone: the latest pay or skip with
   * markPaymentsUnpaid, an overpayment with undoDebtOverpayment
   */
  open: Scalars['Boolean']['output'];
};

export type PaymentRecordDebt = {
  __typename: 'PaymentRecordDebt';
  balanceAfter: Scalars['Float']['output'];
  /** Interest added up to the payment's date, worked out each day from the APR */
  interest: Scalars['Float']['output'];
  /** How much less is owed afterwards; negative when it went up */
  reduction: Scalars['Float']['output'];
};

export type PaymentRecordKind = 'BALANCE_SET' | 'OVERPAYMENT' | 'PAID' | 'SKIPPED';

export type PaymentType = 'EXPENSE' | 'INCOME';

export type Query = {
  __typename: 'Query';
  /** One of the signed-in user's accounts, e.g. to read its history */
  account: Maybe<Account>;
  /** One of the signed-in user's budgets; their default budget when no id is given */
  budget: Maybe<Budget>;
  /** Whether the token from a reset link can still be used */
  passwordResetTokenValid: PasswordResetTokenCheck;
  /** One of the signed-in user's recurring payments, e.g. to read a debt's history */
  recurringPayment: Maybe<RecurringPayment>;
  /** The signed-in user */
  tokenFindUser: Maybe<User>;
};

export type QueryAccountArgs = {
  id: Scalars['ID']['input'];
};

export type QueryBudgetArgs = {
  id?: InputMaybe<Scalars['ID']['input']>;
};

export type QueryPasswordResetTokenValidArgs = {
  token: Scalars['String']['input'];
};

export type QueryRecurringPaymentArgs = {
  id: Scalars['ID']['input'];
};

export type RecurringPayment = {
  __typename: 'RecurringPayment';
  /** The account it goes out of, or an income goes into. Null: the one pay lands in. */
  account: Maybe<Scalars['ID']['output']>;
  amount: Scalars['Float']['output'];
  category: PaymentCategory;
  /** Set when it's paying off a loan or card; only ever on an expense */
  debt: Maybe<Debt>;
  /** When the reminder before each due date goes off */
  dueReminder: ReminderTiming;
  firstPaymentDate: Scalars['Date']['output'];
  frequency: PaymentFrequency;
  /**
   * Everything that's happened to it, newest first: pays, skips, overpayments and debt balances
   * set by hand. Up to 200. Records from before the current cycle can't be undone.
   */
  history: Array<PaymentRecord>;
  /** The years it has records in, newest first, for paging through its history by year */
  historyYears: Array<Scalars['Int']['output']>;
  /** A logo shown in place of its letter: a link to an image. Null: the letter. */
  iconUrl: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  lastPaymentDate: Maybe<Scalars['Date']['output']>;
  name: Scalars['String']['output'];
  /**
   * The next date still to pay or skip, worked out from the schedule. Null once it has ended.
   * Dates are as the schedule gives them, before moving off weekends and bank holidays.
   */
  nextDueDate: Maybe<Scalars['Date']['output']>;
  /** When a date on a weekend or bank holiday goes out. Null: the budget's nonWorkingDay. */
  nonWorkingDay: Maybe<NonWorkingDay>;
  /**
   * Another of the budget's accounts it moves money into, like a standing order: marking it paid
   * adds the amount there. Only ever on an expense, and never on a debt.
   */
  paysInto: Maybe<Scalars['ID']['output']>;
  /**
   * When a policy or contract renews; the payments carry on past it. Never set on yearly
   * payments, which renew with each payment.
   */
  renewalDate: Maybe<Scalars['Date']['output']>;
  /**
   * When the reminder before it renews goes off. A yearly payment counts back from each payment.
   * A debt has no renewal, so for it this is when the reminder before its rate ends goes off, and
   * the usual timing is 3 months before.
   */
  renewalReminder: ReminderTiming;
  /**
   * Its pays and skips since the cycle started, oldest first: what the dashboard shows as paid or
   * skipped, and what markPaymentsUnpaid takes back (the latest first)
   */
  thisCycle: Array<PaymentRecord>;
  type: PaymentType;
};

export type RecurringPaymentHistoryArgs = {
  year?: InputMaybe<Scalars['Int']['input']>;
};

/** A recurring payment created alongside its budget, so it has no budgetId yet */
export type RecurringPaymentInput = {
  /** An account in the same budget: a spending one for an expense. Null: the one pay lands in. */
  account?: InputMaybe<Scalars['ID']['input']>;
  amount: Scalars['Float']['input'];
  category: PaymentCategory;
  debt?: InputMaybe<DebtInput>;
  dueReminder?: InputMaybe<ReminderTimingInput>;
  firstPaymentDate: Scalars['String']['input'];
  frequency: PaymentFrequency;
  lastPaymentDate?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  /** Null follows the budget's nonWorkingDay */
  nonWorkingDay?: InputMaybe<NonWorkingDay>;
  /** Another account in the same budget; on an update, null stops it */
  paysInto?: InputMaybe<Scalars['ID']['input']>;
  renewalDate?: InputMaybe<Scalars['String']['input']>;
  renewalReminder?: InputMaybe<ReminderTimingInput>;
  type: PaymentType;
};

export type RecurringPaymentResponse = {
  __typename: 'RecurringPaymentResponse';
  recurringPayment: Maybe<RecurringPayment>;
  success: Scalars['Boolean']['output'];
};

export type RegisterInput = {
  email: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  password: Scalars['String']['input'];
  surname: Scalars['String']['input'];
};

export type ReminderAction = 'CLEAR' | 'LATER' | 'READ' | 'RESTORE';

/** When reminders go off for anything without its own timing */
export type ReminderSettings = {
  __typename: 'ReminderSettings';
  /** Whether payday has a reminder */
  payday: Scalars['Boolean']['output'];
  /** Days before a payment is due: 0, 1, 3 or 7 */
  paymentDays: Scalars['Int']['output'];
  /** Days before a renewal: 7, 14 or 30 */
  renewalDays: Scalars['Int']['output'];
};

/**
 * What the user did with one reminder. The app works the reminders out from the payments, notes
 * and payday; only this is kept, so it follows the user between devices.
 */
export type ReminderState = {
  __typename: 'ReminderState';
  /** Put away for good */
  cleared: Scalars['Boolean']['output'];
  /** What it's about and the date it's for, e.g. "due:<payment id>:2026-10-09" */
  key: Scalars['String']['output'];
  /** Seen, so it no longer counts towards the bell's number */
  read: Scalars['Boolean']['output'];
  /** Put away until this day, when it goes off again */
  snoozedUntil: Maybe<Scalars['Date']['output']>;
};

export type ReminderStatesResponse = {
  __typename: 'ReminderStatesResponse';
  /** The reminders' states after the change */
  states: Array<ReminderState>;
  success: Scalars['Boolean']['output'];
};

/**
 * When one reminder goes off: never (off), or a number of days before. Days left out (null)
 * follow the budget's usual timing.
 */
export type ReminderTiming = {
  __typename: 'ReminderTiming';
  days: Maybe<Scalars['Int']['output']>;
  off: Scalars['Boolean']['output'];
};

export type ReminderTimingInput = {
  days?: InputMaybe<Scalars['Int']['input']>;
  off: Scalars['Boolean']['input'];
};

/** A recurring payment to skip, and the date the skip starts from */
export type SkipRecurringPaymentInput = {
  /**
   * The date the skip starts from, as YYYY-MM-DD: the payment's nextDueDate as the app last read
   * it. Once that date has been paid or skipped, nothing changes, so sending it again is safe. A
   * later date than the next one is refused with PAYMENT_DATE_CHANGED.
   */
  nextDueDate: Scalars['String']['input'];
  recurringPaymentId: Scalars['ID']['input'];
};

export type SkipRecurringPaymentsInput = {
  budgetId: Scalars['ID']['input'];
  recurringPayments: Array<SkipRecurringPaymentInput>;
  /**
   * Skips every date before this day (YYYY-MM-DD), usually the next payday. Without it, only the
   * next date is skipped.
   */
  until?: InputMaybe<Scalars['String']['input']>;
};

export type StartPaydayCycleInput = {
  /** Savings balances the user checked at the same time */
  accountBalances?: InputMaybe<Array<AccountBalanceInput>>;
  /**
   * Recorded as paid in the new cycle without changing the confirmed balance, which allows for
   * them
   */
  alreadyPaid?: InputMaybe<AlreadyPaidInput>;
  budgetId: Scalars['ID']['input'];
  /**
   * PAID and SKIPPED are recorded and move the payment on; DUE leaves it overdue. One that isn't
   * listed stays due too.
   */
  leftOver: Array<LeftOverPaymentInput>;
  /** The balance of the account pay lands in, as the user confirmed it */
  paidIntoBalance: Scalars['Float']['input'];
  /** The payday being started, as YYYY-MM-DD */
  payday: Scalars['String']['input'];
};

/** For operations with nothing to give back but whether they worked */
export type SuccessResponse = {
  __typename: 'SuccessResponse';
  success: Scalars['Boolean']['output'];
};

export type ThemePreference = 'DARK' | 'LIGHT' | 'SYSTEM';

export type UndoDebtOverpaymentInput = {
  budgetId: Scalars['ID']['input'];
  /** An overpayment record from this cycle */
  recordId: Scalars['ID']['input'];
};

/** A recurring payment, and the pay or skip being undone */
export type UndoRecurringPaymentInput = {
  /**
   * The record being undone: the payment's latest pay or skip this cycle as the app last read it
   * (the last of thisCycle). Once it's been undone, nothing changes, so sending it again is safe.
   * If a later pay or skip has been made since, it's refused with PAYMENT_DATE_CHANGED.
   */
  recordId: Scalars['ID']['input'];
  recurringPaymentId: Scalars['ID']['input'];
};

export type UpdateAccountBalancesInput = {
  balances: Array<AccountBalanceInput>;
  budgetId: Scalars['ID']['input'];
};

/**
 * Only what's given changes. A balance that's given is dated now. paidInto can only be true: it
 * moves where pay lands to this account, which then always counts.
 */
export type UpdateAccountInput = {
  balance?: InputMaybe<Scalars['Float']['input']>;
  counts?: InputMaybe<Scalars['Boolean']['input']>;
  /** https:// only; blank or null shows the letter again */
  iconUrl?: InputMaybe<Scalars['String']['input']>;
  /** Null stops it */
  interest?: InputMaybe<AccountInterestInput>;
  kind?: InputMaybe<AccountKind>;
  name?: InputMaybe<Scalars['String']['input']>;
  paidInto?: InputMaybe<Scalars['Boolean']['input']>;
  purpose?: InputMaybe<Scalars['String']['input']>;
};

/** Balances are set on the accounts, with updateAccount */
export type UpdateBudgetInput = {
  monthlyIncome?: InputMaybe<Scalars['Float']['input']>;
  nonWorkingDay?: InputMaybe<NonWorkingDay>;
};

/** Whatever is left out stays as it is */
export type UpdateCalendarFeedInput = {
  budgetId: Scalars['ID']['input'];
  debtFree?: InputMaybe<Scalars['Boolean']['input']>;
  /** Turning it on gives it an address; turning it off stops the address working */
  enabled?: InputMaybe<Scalars['Boolean']['input']>;
  notes?: InputMaybe<Scalars['Boolean']['input']>;
  paydays?: InputMaybe<Scalars['Boolean']['input']>;
  payments?: InputMaybe<Scalars['Boolean']['input']>;
  renewals?: InputMaybe<Scalars['Boolean']['input']>;
  showAmounts?: InputMaybe<Scalars['Boolean']['input']>;
};

/** Whatever is left out stays as it is; a null date or payment takes it off */
export type UpdateNoteInput = {
  body?: InputMaybe<Scalars['String']['input']>;
  color?: InputMaybe<NoteColor>;
  date?: InputMaybe<Scalars['String']['input']>;
  payment?: InputMaybe<Scalars['ID']['input']>;
  remind?: InputMaybe<Array<Scalars['Int']['input']>>;
  repeat?: InputMaybe<NoteRepeat>;
};

export type UpdateOneOffPaymentInput = {
  /** An account in the same budget: a spending one for an expense. Null: the one pay lands in. */
  account?: InputMaybe<Scalars['ID']['input']>;
  amount?: InputMaybe<Scalars['Float']['input']>;
  category?: InputMaybe<PaymentCategory>;
  dueDate?: InputMaybe<Scalars['String']['input']>;
  dueReminder?: InputMaybe<ReminderTimingInput>;
  /** https:// only; blank or null shows the letter again */
  iconUrl?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<PaymentType>;
};

export type UpdateOneOffPaymentResponse = {
  __typename: 'UpdateOneOffPaymentResponse';
  /**
   * How far this moved the budget's balances, negative for down: a paid one-off's account is
   * corrected when its amount, type or account changes. 0 when it left the balance alone in the
   * first place, or the balance has been typed in since it was paid.
   */
  balanceChange: Scalars['Float']['output'];
  /** With the balances as they are now */
  budget: Budget;
  oneOffPayment: Maybe<OneOffPayment>;
  success: Scalars['Boolean']['output'];
};

export type UpdateRecurringPaymentInput = {
  /** An account in the same budget: a spending one for an expense. Null: the one pay lands in. */
  account?: InputMaybe<Scalars['ID']['input']>;
  amount?: InputMaybe<Scalars['Float']['input']>;
  category?: InputMaybe<PaymentCategory>;
  debt?: InputMaybe<DebtInput>;
  dueReminder?: InputMaybe<ReminderTimingInput>;
  firstPaymentDate?: InputMaybe<Scalars['String']['input']>;
  frequency?: InputMaybe<PaymentFrequency>;
  /** https:// only; blank or null shows the letter again */
  iconUrl?: InputMaybe<Scalars['String']['input']>;
  lastPaymentDate?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  /** Null follows the budget's nonWorkingDay */
  nonWorkingDay?: InputMaybe<NonWorkingDay>;
  /** Another account in the same budget; on an update, null stops it */
  paysInto?: InputMaybe<Scalars['ID']['input']>;
  renewalDate?: InputMaybe<Scalars['String']['input']>;
  renewalReminder?: InputMaybe<ReminderTimingInput>;
  type?: InputMaybe<PaymentType>;
};

/** Whatever is left out stays as it is */
export type UpdateReminderSettingsInput = {
  budgetId: Scalars['ID']['input'];
  payday?: InputMaybe<Scalars['Boolean']['input']>;
  paymentDays?: InputMaybe<Scalars['Int']['input']>;
  renewalDays?: InputMaybe<Scalars['Int']['input']>;
};

export type UpdateRemindersInput = {
  action: ReminderAction;
  budgetId: Scalars['ID']['input'];
  /** The reminders' ReminderState keys */
  keys: Array<Scalars['String']['input']>;
  /** For LATER: the day it comes back, YYYY-MM-DD, after today and within a year */
  until?: InputMaybe<Scalars['String']['input']>;
};

export type User = {
  __typename: 'User';
  /** A hex colour, e.g. #3B82F6; null when not chosen yet */
  accent: Maybe<Scalars['String']['output']>;
  /** Null until they've made a budget */
  budget: Maybe<Scalars['ID']['output']>;
  email: Scalars['String']['output'];
  firstName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  surname: Scalars['String']['output'];
  /** Not chosen yet when null, so a device keeps what it already shows */
  theme: Maybe<ThemePreference>;
  /** Whether the first-time tour has been offered, on any device */
  tourSeen: Scalars['Boolean']['output'];
};

export type UserDetailsInput = {
  email: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  surname: Scalars['String']['input'];
};

export type UserResponse = {
  __typename: 'UserResponse';
  success: Scalars['Boolean']['output'];
  user: Maybe<User>;
};

export type Weekday = 'FRIDAY' | 'MONDAY' | 'THURSDAY' | 'TUESDAY' | 'WEDNESDAY';
