/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type * as Types from './schema';

import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type AccountFieldsFragment = {
  __typename: 'Account';
  id: string;
  name: string;
  kind: Types.AccountKind;
  balance: number;
  counts: boolean;
  paidInto: boolean;
  purpose: string | null;
  iconUrl: string | null;
  balanceUpdatedAt: string;
  interest: {
    __typename: 'AccountInterest';
    rate: number;
    frequency: Types.InterestFrequency | null;
    day: number | null;
    nextDate: string | null;
    accrued: number;
    accruedTo: string | null;
    added: Array<{
      __typename: 'InterestAdded';
      date: string;
      amount: number;
      balanceAfter: number;
    }>;
  } | null;
};

export type AccountHistoryQueryVariables = Exact<{
  id: string | number;
  year: number;
}>;

export type AccountHistoryQuery = {
  account: {
    __typename: 'Account';
    id: string;
    historyYears: Array<number>;
    history: Array<{
      __typename: 'AccountChange';
      id: string;
      kind: Types.AccountChangeKind;
      date: string;
      change: number;
      balanceAfter: number;
      name: string | null;
    }>;
  } | null;
};

export type AssignPaymentAccountsMutationVariables = Exact<{
  input: Types.AssignPaymentAccountsInput;
}>;

export type AssignPaymentAccountsMutation = {
  assignPaymentAccounts: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      recurringPayments: Array<{
        __typename: 'RecurringPayment';
        id: string;
        name: string;
        amount: number;
        category: Types.PaymentCategory;
        frequency: Types.PaymentFrequency;
        type: Types.PaymentType;
        firstPaymentDate: string;
        lastPaymentDate: string | null;
        nextDueDate: string | null;
        renewalDate: string | null;
        account: string | null;
        paysInto: string | null;
        nonWorkingDay: Types.NonWorkingDay | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        thisCycle: Array<{
          __typename: 'PaymentRecord';
          id: string;
          kind: Types.PaymentRecordKind;
          dates: Array<string>;
          balanceChange: number;
        }>;
        debt: {
          __typename: 'Debt';
          balance: number;
          startingBalance: number | null;
          apr: number;
          balanceUpdatedAt: string | null;
          paidOffThisCycle: number;
          accrued: number;
          accruedTo: string | null;
          rateEndsOn: string | null;
        } | null;
      }>;
    } | null;
  };
};

export type CatchUpInterestMutationVariables = Exact<{
  budgetId: string | number;
}>;

export type CatchUpInterestMutation = {
  catchUpInterest: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    } | null;
  };
};

export type CreateAccountMutationVariables = Exact<{
  input: Types.CreateAccountInput;
}>;

export type CreateAccountMutation = {
  createAccount: {
    __typename: 'AccountResponse';
    account: {
      __typename: 'Account';
      id: string;
      name: string;
      kind: Types.AccountKind;
      balance: number;
      counts: boolean;
      paidInto: boolean;
      purpose: string | null;
      iconUrl: string | null;
      balanceUpdatedAt: string;
      interest: {
        __typename: 'AccountInterest';
        rate: number;
        frequency: Types.InterestFrequency | null;
        day: number | null;
        nextDate: string | null;
        accrued: number;
        accruedTo: string | null;
        added: Array<{
          __typename: 'InterestAdded';
          date: string;
          amount: number;
          balanceAfter: number;
        }>;
      } | null;
    } | null;
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
      recurringPayments: Array<{
        __typename: 'RecurringPayment';
        id: string;
        name: string;
        amount: number;
        category: Types.PaymentCategory;
        frequency: Types.PaymentFrequency;
        type: Types.PaymentType;
        firstPaymentDate: string;
        lastPaymentDate: string | null;
        nextDueDate: string | null;
        renewalDate: string | null;
        account: string | null;
        paysInto: string | null;
        nonWorkingDay: Types.NonWorkingDay | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        thisCycle: Array<{
          __typename: 'PaymentRecord';
          id: string;
          kind: Types.PaymentRecordKind;
          dates: Array<string>;
          balanceChange: number;
        }>;
        debt: {
          __typename: 'Debt';
          balance: number;
          startingBalance: number | null;
          apr: number;
          balanceUpdatedAt: string | null;
          paidOffThisCycle: number;
          accrued: number;
          accruedTo: string | null;
          rateEndsOn: string | null;
        } | null;
      }>;
    } | null;
  };
};

export type DeleteAccountMutationVariables = Exact<{
  id: string | number;
}>;

export type DeleteAccountMutation = {
  deleteAccount: {
    __typename: 'AccountResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
      recurringPayments: Array<{
        __typename: 'RecurringPayment';
        id: string;
        name: string;
        amount: number;
        category: Types.PaymentCategory;
        frequency: Types.PaymentFrequency;
        type: Types.PaymentType;
        firstPaymentDate: string;
        lastPaymentDate: string | null;
        nextDueDate: string | null;
        renewalDate: string | null;
        account: string | null;
        paysInto: string | null;
        nonWorkingDay: Types.NonWorkingDay | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        thisCycle: Array<{
          __typename: 'PaymentRecord';
          id: string;
          kind: Types.PaymentRecordKind;
          dates: Array<string>;
          balanceChange: number;
        }>;
        debt: {
          __typename: 'Debt';
          balance: number;
          startingBalance: number | null;
          apr: number;
          balanceUpdatedAt: string | null;
          paidOffThisCycle: number;
          accrued: number;
          accruedTo: string | null;
          rateEndsOn: string | null;
        } | null;
      }>;
      oneOffPayments: Array<{
        __typename: 'OneOffPayment';
        id: string;
        name: string;
        amount: number;
        dueDate: string;
        type: Types.PaymentType;
        category: Types.PaymentCategory;
        paidAt: string | null;
        balanceChange: number | null;
        paidAccount: string | null;
        account: string | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      }>;
    } | null;
  };
};

export type UpdateAccountMutationVariables = Exact<{
  id: string | number;
  input: Types.UpdateAccountInput;
}>;

export type UpdateAccountMutation = {
  updateAccount: {
    __typename: 'AccountResponse';
    account: {
      __typename: 'Account';
      id: string;
      name: string;
      kind: Types.AccountKind;
      balance: number;
      counts: boolean;
      paidInto: boolean;
      purpose: string | null;
      iconUrl: string | null;
      balanceUpdatedAt: string;
      interest: {
        __typename: 'AccountInterest';
        rate: number;
        frequency: Types.InterestFrequency | null;
        day: number | null;
        nextDate: string | null;
        accrued: number;
        accruedTo: string | null;
        added: Array<{
          __typename: 'InterestAdded';
          date: string;
          amount: number;
          balanceAfter: number;
        }>;
      } | null;
    } | null;
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
      recurringPayments: Array<{
        __typename: 'RecurringPayment';
        id: string;
        name: string;
        amount: number;
        category: Types.PaymentCategory;
        frequency: Types.PaymentFrequency;
        type: Types.PaymentType;
        firstPaymentDate: string;
        lastPaymentDate: string | null;
        nextDueDate: string | null;
        renewalDate: string | null;
        account: string | null;
        paysInto: string | null;
        nonWorkingDay: Types.NonWorkingDay | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        thisCycle: Array<{
          __typename: 'PaymentRecord';
          id: string;
          kind: Types.PaymentRecordKind;
          dates: Array<string>;
          balanceChange: number;
        }>;
        debt: {
          __typename: 'Debt';
          balance: number;
          startingBalance: number | null;
          apr: number;
          balanceUpdatedAt: string | null;
          paidOffThisCycle: number;
          accrued: number;
          accruedTo: string | null;
          rateEndsOn: string | null;
        } | null;
      }>;
      oneOffPayments: Array<{
        __typename: 'OneOffPayment';
        id: string;
        name: string;
        amount: number;
        dueDate: string;
        type: Types.PaymentType;
        category: Types.PaymentCategory;
        paidAt: string | null;
        balanceChange: number | null;
        paidAccount: string | null;
        account: string | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      }>;
    } | null;
  };
};

export type UpdateAccountBalancesMutationVariables = Exact<{
  input: Types.UpdateAccountBalancesInput;
}>;

export type UpdateAccountBalancesMutation = {
  updateAccountBalances: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    } | null;
  };
};

export type AuthSessionFragment = {
  __typename: 'AuthData';
  token: string;
  tokenExpiration: number;
  user: {
    __typename: 'User';
    id: string;
    budget: string | null;
    email: string;
    firstName: string;
    surname: string;
    theme: Types.ThemePreference | null;
    accent: string | null;
    tourSeen: boolean;
  };
};

export type LoginMutationVariables = Exact<{
  email: string;
  password: string;
}>;

export type LoginMutation = {
  login: {
    __typename: 'AuthData';
    token: string;
    tokenExpiration: number;
    user: {
      __typename: 'User';
      id: string;
      budget: string | null;
      email: string;
      firstName: string;
      surname: string;
      theme: Types.ThemePreference | null;
      accent: string | null;
      tourSeen: boolean;
    };
  };
};

export type LogoutMutationVariables = Exact<{ [key: string]: never }>;

export type LogoutMutation = { logout: { __typename: 'SuccessResponse'; success: boolean } };

export type LogoutEverywhereMutationVariables = Exact<{ [key: string]: never }>;

export type LogoutEverywhereMutation = {
  logoutEverywhere: { __typename: 'SuccessResponse'; success: boolean };
};

export type PasswordResetTokenValidQueryVariables = Exact<{
  token: string;
}>;

export type PasswordResetTokenValidQuery = {
  passwordResetTokenValid: {
    __typename: 'PasswordResetTokenCheck';
    valid: boolean;
    email: string | null;
  };
};

export type RefreshSessionMutationVariables = Exact<{ [key: string]: never }>;

export type RefreshSessionMutation = {
  refreshSession: {
    __typename: 'AuthData';
    token: string;
    tokenExpiration: number;
    user: {
      __typename: 'User';
      id: string;
      budget: string | null;
      email: string;
      firstName: string;
      surname: string;
      theme: Types.ThemePreference | null;
      accent: string | null;
      tourSeen: boolean;
    };
  };
};

export type RegisterAndLoginMutationVariables = Exact<{
  input: Types.RegisterInput;
}>;

export type RegisterAndLoginMutation = {
  registerAndLogin: {
    __typename: 'AuthData';
    token: string;
    tokenExpiration: number;
    user: {
      __typename: 'User';
      id: string;
      budget: string | null;
      email: string;
      firstName: string;
      surname: string;
      theme: Types.ThemePreference | null;
      accent: string | null;
      tourSeen: boolean;
    };
  };
};

export type RequestPasswordResetMutationVariables = Exact<{
  email: string;
}>;

export type RequestPasswordResetMutation = {
  requestPasswordReset: { __typename: 'SuccessResponse'; success: boolean };
};

export type ResetPasswordMutationVariables = Exact<{
  token: string;
  password: string;
}>;

export type ResetPasswordMutation = {
  resetPassword: {
    __typename: 'AuthData';
    token: string;
    tokenExpiration: number;
    user: {
      __typename: 'User';
      id: string;
      budget: string | null;
      email: string;
      firstName: string;
      surname: string;
      theme: Types.ThemePreference | null;
      accent: string | null;
      tourSeen: boolean;
    };
  };
};

export type BudgetQueryVariables = Exact<{ [key: string]: never }>;

export type BudgetQuery = {
  budget: {
    __typename: 'Budget';
    id: string;
    bankBalance: number;
    monthlyIncome: number;
    cycleStartedOn: string | null;
    nonWorkingDay: Types.NonWorkingDay;
    accounts: Array<{
      __typename: 'Account';
      id: string;
      name: string;
      kind: Types.AccountKind;
      balance: number;
      counts: boolean;
      paidInto: boolean;
      purpose: string | null;
      iconUrl: string | null;
      balanceUpdatedAt: string;
      interest: {
        __typename: 'AccountInterest';
        rate: number;
        frequency: Types.InterestFrequency | null;
        day: number | null;
        nextDate: string | null;
        accrued: number;
        accruedTo: string | null;
        added: Array<{
          __typename: 'InterestAdded';
          date: string;
          amount: number;
          balanceAfter: number;
        }>;
      } | null;
    }>;
    payday: {
      __typename: 'Payday';
      id: string;
      frequency: Types.PayFrequency;
      type: Types.PaydayType;
      dayOfMonth: number | null;
      weekday: Types.Weekday | null;
      firstPayDate: string | null;
      bankHolidayRegion: Types.BankHolidayRegion | null;
      overrides: Array<{ __typename: 'PaydayOverride'; for: string; date: string }>;
      scheduleChange: { __typename: 'PaydayScheduleChange'; on: string; lastPayday: string } | null;
    } | null;
    recurringPayments: Array<{
      __typename: 'RecurringPayment';
      id: string;
      name: string;
      amount: number;
      category: Types.PaymentCategory;
      frequency: Types.PaymentFrequency;
      type: Types.PaymentType;
      firstPaymentDate: string;
      lastPaymentDate: string | null;
      nextDueDate: string | null;
      renewalDate: string | null;
      account: string | null;
      paysInto: string | null;
      nonWorkingDay: Types.NonWorkingDay | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      thisCycle: Array<{
        __typename: 'PaymentRecord';
        id: string;
        kind: Types.PaymentRecordKind;
        dates: Array<string>;
        balanceChange: number;
      }>;
      debt: {
        __typename: 'Debt';
        balance: number;
        startingBalance: number | null;
        apr: number;
        balanceUpdatedAt: string | null;
        paidOffThisCycle: number;
        accrued: number;
        accruedTo: string | null;
        rateEndsOn: string | null;
      } | null;
    }>;
    oneOffPayments: Array<{
      __typename: 'OneOffPayment';
      id: string;
      name: string;
      amount: number;
      dueDate: string;
      type: Types.PaymentType;
      category: Types.PaymentCategory;
      paidAt: string | null;
      balanceChange: number | null;
      paidAccount: string | null;
      account: string | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
    }>;
    notes: Array<{
      __typename: 'Note';
      id: string;
      body: string;
      color: Types.NoteColor;
      date: string | null;
      remind: Array<number>;
      repeat: Types.NoteRepeat;
      payment: string | null;
      createdAt: string;
      updatedAt: string;
    }>;
    reminderSettings: {
      __typename: 'ReminderSettings';
      paymentDays: number;
      renewalDays: number;
      payday: boolean;
    };
    reminderStates: Array<{
      __typename: 'ReminderState';
      key: string;
      read: boolean;
      cleared: boolean;
      snoozedUntil: string | null;
    }>;
    calendarFeed: {
      __typename: 'CalendarFeed';
      token: string | null;
      payments: boolean;
      paydays: boolean;
      renewals: boolean;
      notes: boolean;
      debtFree: boolean;
      showAmounts: boolean;
    };
  } | null;
};

export type BudgetFieldsFragment = {
  __typename: 'Budget';
  id: string;
  bankBalance: number;
  monthlyIncome: number;
  cycleStartedOn: string | null;
  nonWorkingDay: Types.NonWorkingDay;
  accounts: Array<{
    __typename: 'Account';
    id: string;
    name: string;
    kind: Types.AccountKind;
    balance: number;
    counts: boolean;
    paidInto: boolean;
    purpose: string | null;
    iconUrl: string | null;
    balanceUpdatedAt: string;
    interest: {
      __typename: 'AccountInterest';
      rate: number;
      frequency: Types.InterestFrequency | null;
      day: number | null;
      nextDate: string | null;
      accrued: number;
      accruedTo: string | null;
      added: Array<{
        __typename: 'InterestAdded';
        date: string;
        amount: number;
        balanceAfter: number;
      }>;
    } | null;
  }>;
  payday: {
    __typename: 'Payday';
    id: string;
    frequency: Types.PayFrequency;
    type: Types.PaydayType;
    dayOfMonth: number | null;
    weekday: Types.Weekday | null;
    firstPayDate: string | null;
    bankHolidayRegion: Types.BankHolidayRegion | null;
    overrides: Array<{ __typename: 'PaydayOverride'; for: string; date: string }>;
    scheduleChange: { __typename: 'PaydayScheduleChange'; on: string; lastPayday: string } | null;
  } | null;
  recurringPayments: Array<{
    __typename: 'RecurringPayment';
    id: string;
    name: string;
    amount: number;
    category: Types.PaymentCategory;
    frequency: Types.PaymentFrequency;
    type: Types.PaymentType;
    firstPaymentDate: string;
    lastPaymentDate: string | null;
    nextDueDate: string | null;
    renewalDate: string | null;
    account: string | null;
    paysInto: string | null;
    nonWorkingDay: Types.NonWorkingDay | null;
    iconUrl: string | null;
    dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
    renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
    thisCycle: Array<{
      __typename: 'PaymentRecord';
      id: string;
      kind: Types.PaymentRecordKind;
      dates: Array<string>;
      balanceChange: number;
    }>;
    debt: {
      __typename: 'Debt';
      balance: number;
      startingBalance: number | null;
      apr: number;
      balanceUpdatedAt: string | null;
      paidOffThisCycle: number;
      accrued: number;
      accruedTo: string | null;
      rateEndsOn: string | null;
    } | null;
  }>;
  oneOffPayments: Array<{
    __typename: 'OneOffPayment';
    id: string;
    name: string;
    amount: number;
    dueDate: string;
    type: Types.PaymentType;
    category: Types.PaymentCategory;
    paidAt: string | null;
    balanceChange: number | null;
    paidAccount: string | null;
    account: string | null;
    iconUrl: string | null;
    dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
  }>;
  notes: Array<{
    __typename: 'Note';
    id: string;
    body: string;
    color: Types.NoteColor;
    date: string | null;
    remind: Array<number>;
    repeat: Types.NoteRepeat;
    payment: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
  reminderSettings: {
    __typename: 'ReminderSettings';
    paymentDays: number;
    renewalDays: number;
    payday: boolean;
  };
  reminderStates: Array<{
    __typename: 'ReminderState';
    key: string;
    read: boolean;
    cleared: boolean;
    snoozedUntil: string | null;
  }>;
  calendarFeed: {
    __typename: 'CalendarFeed';
    token: string | null;
    payments: boolean;
    paydays: boolean;
    renewals: boolean;
    notes: boolean;
    debtFree: boolean;
    showAmounts: boolean;
  };
};

export type CreateBudgetMutationVariables = Exact<{
  input: Types.CreateBudgetInput;
}>;

export type CreateBudgetMutation = {
  createBudget: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      monthlyIncome: number;
      cycleStartedOn: string | null;
      nonWorkingDay: Types.NonWorkingDay;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
      payday: {
        __typename: 'Payday';
        id: string;
        frequency: Types.PayFrequency;
        type: Types.PaydayType;
        dayOfMonth: number | null;
        weekday: Types.Weekday | null;
        firstPayDate: string | null;
        bankHolidayRegion: Types.BankHolidayRegion | null;
        overrides: Array<{ __typename: 'PaydayOverride'; for: string; date: string }>;
        scheduleChange: {
          __typename: 'PaydayScheduleChange';
          on: string;
          lastPayday: string;
        } | null;
      } | null;
      recurringPayments: Array<{
        __typename: 'RecurringPayment';
        id: string;
        name: string;
        amount: number;
        category: Types.PaymentCategory;
        frequency: Types.PaymentFrequency;
        type: Types.PaymentType;
        firstPaymentDate: string;
        lastPaymentDate: string | null;
        nextDueDate: string | null;
        renewalDate: string | null;
        account: string | null;
        paysInto: string | null;
        nonWorkingDay: Types.NonWorkingDay | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        thisCycle: Array<{
          __typename: 'PaymentRecord';
          id: string;
          kind: Types.PaymentRecordKind;
          dates: Array<string>;
          balanceChange: number;
        }>;
        debt: {
          __typename: 'Debt';
          balance: number;
          startingBalance: number | null;
          apr: number;
          balanceUpdatedAt: string | null;
          paidOffThisCycle: number;
          accrued: number;
          accruedTo: string | null;
          rateEndsOn: string | null;
        } | null;
      }>;
      oneOffPayments: Array<{
        __typename: 'OneOffPayment';
        id: string;
        name: string;
        amount: number;
        dueDate: string;
        type: Types.PaymentType;
        category: Types.PaymentCategory;
        paidAt: string | null;
        balanceChange: number | null;
        paidAccount: string | null;
        account: string | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      }>;
      notes: Array<{
        __typename: 'Note';
        id: string;
        body: string;
        color: Types.NoteColor;
        date: string | null;
        remind: Array<number>;
        repeat: Types.NoteRepeat;
        payment: string | null;
        createdAt: string;
        updatedAt: string;
      }>;
      reminderSettings: {
        __typename: 'ReminderSettings';
        paymentDays: number;
        renewalDays: number;
        payday: boolean;
      };
      reminderStates: Array<{
        __typename: 'ReminderState';
        key: string;
        read: boolean;
        cleared: boolean;
        snoozedUntil: string | null;
      }>;
      calendarFeed: {
        __typename: 'CalendarFeed';
        token: string | null;
        payments: boolean;
        paydays: boolean;
        renewals: boolean;
        notes: boolean;
        debtFree: boolean;
        showAmounts: boolean;
      };
    } | null;
  };
};

export type LogDebtOverpaymentMutationVariables = Exact<{
  input: Types.LogDebtOverpaymentInput;
}>;

export type LogDebtOverpaymentMutation = {
  logDebtOverpayment: {
    __typename: 'LogDebtOverpaymentResponse';
    recordId: string | null;
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    } | null;
    changedRecurringPayments: Array<{
      __typename: 'RecurringPayment';
      id: string;
      name: string;
      amount: number;
      category: Types.PaymentCategory;
      frequency: Types.PaymentFrequency;
      type: Types.PaymentType;
      firstPaymentDate: string;
      lastPaymentDate: string | null;
      nextDueDate: string | null;
      renewalDate: string | null;
      account: string | null;
      paysInto: string | null;
      nonWorkingDay: Types.NonWorkingDay | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      thisCycle: Array<{
        __typename: 'PaymentRecord';
        id: string;
        kind: Types.PaymentRecordKind;
        dates: Array<string>;
        balanceChange: number;
      }>;
      debt: {
        __typename: 'Debt';
        balance: number;
        startingBalance: number | null;
        apr: number;
        balanceUpdatedAt: string | null;
        paidOffThisCycle: number;
        accrued: number;
        accruedTo: string | null;
        rateEndsOn: string | null;
      } | null;
    }>;
  };
};

export type MarkPaymentsPaidMutationVariables = Exact<{
  input: Types.MarkPaymentsPaidInput;
}>;

export type MarkPaymentsPaidMutation = {
  markPaymentsPaid: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    } | null;
    changedRecurringPayments: Array<{
      __typename: 'RecurringPayment';
      id: string;
      name: string;
      amount: number;
      category: Types.PaymentCategory;
      frequency: Types.PaymentFrequency;
      type: Types.PaymentType;
      firstPaymentDate: string;
      lastPaymentDate: string | null;
      nextDueDate: string | null;
      renewalDate: string | null;
      account: string | null;
      paysInto: string | null;
      nonWorkingDay: Types.NonWorkingDay | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      thisCycle: Array<{
        __typename: 'PaymentRecord';
        id: string;
        kind: Types.PaymentRecordKind;
        dates: Array<string>;
        balanceChange: number;
      }>;
      debt: {
        __typename: 'Debt';
        balance: number;
        startingBalance: number | null;
        apr: number;
        balanceUpdatedAt: string | null;
        paidOffThisCycle: number;
        accrued: number;
        accruedTo: string | null;
        rateEndsOn: string | null;
      } | null;
    }>;
    changedOneOffPayments: Array<{
      __typename: 'OneOffPayment';
      id: string;
      name: string;
      amount: number;
      dueDate: string;
      type: Types.PaymentType;
      category: Types.PaymentCategory;
      paidAt: string | null;
      balanceChange: number | null;
      paidAccount: string | null;
      account: string | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
    }>;
  };
};

export type MarkPaymentsUnpaidMutationVariables = Exact<{
  input: Types.MarkPaymentsUnpaidInput;
}>;

export type MarkPaymentsUnpaidMutation = {
  markPaymentsUnpaid: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    } | null;
    changedRecurringPayments: Array<{
      __typename: 'RecurringPayment';
      id: string;
      name: string;
      amount: number;
      category: Types.PaymentCategory;
      frequency: Types.PaymentFrequency;
      type: Types.PaymentType;
      firstPaymentDate: string;
      lastPaymentDate: string | null;
      nextDueDate: string | null;
      renewalDate: string | null;
      account: string | null;
      paysInto: string | null;
      nonWorkingDay: Types.NonWorkingDay | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      thisCycle: Array<{
        __typename: 'PaymentRecord';
        id: string;
        kind: Types.PaymentRecordKind;
        dates: Array<string>;
        balanceChange: number;
      }>;
      debt: {
        __typename: 'Debt';
        balance: number;
        startingBalance: number | null;
        apr: number;
        balanceUpdatedAt: string | null;
        paidOffThisCycle: number;
        accrued: number;
        accruedTo: string | null;
        rateEndsOn: string | null;
      } | null;
    }>;
    changedOneOffPayments: Array<{
      __typename: 'OneOffPayment';
      id: string;
      name: string;
      amount: number;
      dueDate: string;
      type: Types.PaymentType;
      category: Types.PaymentCategory;
      paidAt: string | null;
      balanceChange: number | null;
      paidAccount: string | null;
      account: string | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
    }>;
  };
};

export type PayCycleFieldsFragment = {
  __typename: 'PayCycle';
  start: string;
  end: string | null;
  recordedFrom: string | null;
  payments: Array<{
    __typename: 'PaidPayment';
    id: string;
    kind: Types.PaymentRecordKind;
    recurringPaymentId: string | null;
    name: string;
    category: Types.PaymentCategory;
    type: Types.PaymentType;
    date: string;
    amount: number | null;
    estimated: boolean;
    frequency: Types.PaymentFrequency | null;
    iconUrl: string | null;
    account: string | null;
    keptOut: boolean;
    paysInto: string | null;
  }>;
};

export type SkipRecurringPaymentsMutationVariables = Exact<{
  input: Types.SkipRecurringPaymentsInput;
}>;

export type SkipRecurringPaymentsMutation = {
  skipRecurringPayments: {
    __typename: 'BudgetResponse';
    changedRecurringPayments: Array<{
      __typename: 'RecurringPayment';
      id: string;
      name: string;
      amount: number;
      category: Types.PaymentCategory;
      frequency: Types.PaymentFrequency;
      type: Types.PaymentType;
      firstPaymentDate: string;
      lastPaymentDate: string | null;
      nextDueDate: string | null;
      renewalDate: string | null;
      account: string | null;
      paysInto: string | null;
      nonWorkingDay: Types.NonWorkingDay | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      thisCycle: Array<{
        __typename: 'PaymentRecord';
        id: string;
        kind: Types.PaymentRecordKind;
        dates: Array<string>;
        balanceChange: number;
      }>;
      debt: {
        __typename: 'Debt';
        balance: number;
        startingBalance: number | null;
        apr: number;
        balanceUpdatedAt: string | null;
        paidOffThisCycle: number;
        accrued: number;
        accruedTo: string | null;
        rateEndsOn: string | null;
      } | null;
    }>;
  };
};

export type SpendingQueryVariables = Exact<{ [key: string]: never }>;

export type SpendingQuery = {
  budget: {
    __typename: 'Budget';
    id: string;
    payCycles: Array<{
      __typename: 'PayCycle';
      start: string;
      end: string | null;
      recordedFrom: string | null;
      payments: Array<{
        __typename: 'PaidPayment';
        id: string;
        kind: Types.PaymentRecordKind;
        recurringPaymentId: string | null;
        name: string;
        category: Types.PaymentCategory;
        type: Types.PaymentType;
        date: string;
        amount: number | null;
        estimated: boolean;
        frequency: Types.PaymentFrequency | null;
        iconUrl: string | null;
        account: string | null;
        keptOut: boolean;
        paysInto: string | null;
      }>;
    }>;
  } | null;
};

export type StartPaydayCycleMutationVariables = Exact<{
  input: Types.StartPaydayCycleInput;
}>;

export type StartPaydayCycleMutation = {
  startPaydayCycle: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      cycleStartedOn: string | null;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
      recurringPayments: Array<{
        __typename: 'RecurringPayment';
        id: string;
        name: string;
        amount: number;
        category: Types.PaymentCategory;
        frequency: Types.PaymentFrequency;
        type: Types.PaymentType;
        firstPaymentDate: string;
        lastPaymentDate: string | null;
        nextDueDate: string | null;
        renewalDate: string | null;
        account: string | null;
        paysInto: string | null;
        nonWorkingDay: Types.NonWorkingDay | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
        thisCycle: Array<{
          __typename: 'PaymentRecord';
          id: string;
          kind: Types.PaymentRecordKind;
          dates: Array<string>;
          balanceChange: number;
        }>;
        debt: {
          __typename: 'Debt';
          balance: number;
          startingBalance: number | null;
          apr: number;
          balanceUpdatedAt: string | null;
          paidOffThisCycle: number;
          accrued: number;
          accruedTo: string | null;
          rateEndsOn: string | null;
        } | null;
      }>;
      oneOffPayments: Array<{
        __typename: 'OneOffPayment';
        id: string;
        name: string;
        amount: number;
        dueDate: string;
        type: Types.PaymentType;
        category: Types.PaymentCategory;
        paidAt: string | null;
        balanceChange: number | null;
        paidAccount: string | null;
        account: string | null;
        iconUrl: string | null;
        dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      }>;
    } | null;
  };
};

export type UndoDebtOverpaymentMutationVariables = Exact<{
  input: Types.UndoDebtOverpaymentInput;
}>;

export type UndoDebtOverpaymentMutation = {
  undoDebtOverpayment: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    } | null;
    changedRecurringPayments: Array<{
      __typename: 'RecurringPayment';
      id: string;
      name: string;
      amount: number;
      category: Types.PaymentCategory;
      frequency: Types.PaymentFrequency;
      type: Types.PaymentType;
      firstPaymentDate: string;
      lastPaymentDate: string | null;
      nextDueDate: string | null;
      renewalDate: string | null;
      account: string | null;
      paysInto: string | null;
      nonWorkingDay: Types.NonWorkingDay | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      thisCycle: Array<{
        __typename: 'PaymentRecord';
        id: string;
        kind: Types.PaymentRecordKind;
        dates: Array<string>;
        balanceChange: number;
      }>;
      debt: {
        __typename: 'Debt';
        balance: number;
        startingBalance: number | null;
        apr: number;
        balanceUpdatedAt: string | null;
        paidOffThisCycle: number;
        accrued: number;
        accruedTo: string | null;
        rateEndsOn: string | null;
      } | null;
    }>;
  };
};

export type UpdateBudgetMutationVariables = Exact<{
  id: string | number;
  input: Types.UpdateBudgetInput;
}>;

export type UpdateBudgetMutation = {
  updateBudget: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      monthlyIncome: number;
      nonWorkingDay: Types.NonWorkingDay;
    } | null;
  };
};

export type UpdatePaidCategoryMutationVariables = Exact<{
  ids: Array<string | number> | string | number;
  category: Types.PaymentCategory;
}>;

export type UpdatePaidCategoryMutation = {
  updatePaidCategory: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      payCycles: Array<{
        __typename: 'PayCycle';
        start: string;
        end: string | null;
        recordedFrom: string | null;
        payments: Array<{
          __typename: 'PaidPayment';
          id: string;
          kind: Types.PaymentRecordKind;
          recurringPaymentId: string | null;
          name: string;
          category: Types.PaymentCategory;
          type: Types.PaymentType;
          date: string;
          amount: number | null;
          estimated: boolean;
          frequency: Types.PaymentFrequency | null;
          iconUrl: string | null;
          account: string | null;
          keptOut: boolean;
          paysInto: string | null;
        }>;
      }>;
    } | null;
    changedRecurringPayments: Array<{
      __typename: 'RecurringPayment';
      id: string;
      category: Types.PaymentCategory;
    }>;
    changedOneOffPayments: Array<{
      __typename: 'OneOffPayment';
      id: string;
      category: Types.PaymentCategory;
    }>;
  };
};

export type CreateNoteMutationVariables = Exact<{
  input: Types.CreateNoteInput;
}>;

export type CreateNoteMutation = {
  createNote: {
    __typename: 'NoteResponse';
    note: {
      __typename: 'Note';
      id: string;
      body: string;
      color: Types.NoteColor;
      date: string | null;
      remind: Array<number>;
      repeat: Types.NoteRepeat;
      payment: string | null;
      createdAt: string;
      updatedAt: string;
    } | null;
  };
};

export type DeleteNoteMutationVariables = Exact<{
  id: string | number;
}>;

export type DeleteNoteMutation = { deleteNote: { __typename: 'DeleteResponse'; success: boolean } };

export type NoteFieldsFragment = {
  __typename: 'Note';
  id: string;
  body: string;
  color: Types.NoteColor;
  date: string | null;
  remind: Array<number>;
  repeat: Types.NoteRepeat;
  payment: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UpdateNoteMutationVariables = Exact<{
  id: string | number;
  input: Types.UpdateNoteInput;
}>;

export type UpdateNoteMutation = {
  updateNote: {
    __typename: 'NoteResponse';
    note: {
      __typename: 'Note';
      id: string;
      body: string;
      color: Types.NoteColor;
      date: string | null;
      remind: Array<number>;
      repeat: Types.NoteRepeat;
      payment: string | null;
      createdAt: string;
      updatedAt: string;
    } | null;
  };
};

export type PaydayFieldsFragment = {
  __typename: 'Payday';
  id: string;
  frequency: Types.PayFrequency;
  type: Types.PaydayType;
  dayOfMonth: number | null;
  weekday: Types.Weekday | null;
  firstPayDate: string | null;
  bankHolidayRegion: Types.BankHolidayRegion | null;
  overrides: Array<{ __typename: 'PaydayOverride'; for: string; date: string }>;
  scheduleChange: { __typename: 'PaydayScheduleChange'; on: string; lastPayday: string } | null;
};

export type SetPaydayOverrideMutationVariables = Exact<{
  id: string | number;
  for: string;
  date?: string | null | undefined;
}>;

export type SetPaydayOverrideMutation = {
  setPaydayOverride: {
    __typename: 'PaydayResponse';
    payday: {
      __typename: 'Payday';
      id: string;
      frequency: Types.PayFrequency;
      type: Types.PaydayType;
      dayOfMonth: number | null;
      weekday: Types.Weekday | null;
      firstPayDate: string | null;
      bankHolidayRegion: Types.BankHolidayRegion | null;
      overrides: Array<{ __typename: 'PaydayOverride'; for: string; date: string }>;
      scheduleChange: { __typename: 'PaydayScheduleChange'; on: string; lastPayday: string } | null;
    } | null;
  };
};

export type UpdatePaydayMutationVariables = Exact<{
  id: string | number;
  input: Types.PaydayInput;
}>;

export type UpdatePaydayMutation = {
  updatePayday: {
    __typename: 'PaydayResponse';
    payday: {
      __typename: 'Payday';
      id: string;
      frequency: Types.PayFrequency;
      type: Types.PaydayType;
      dayOfMonth: number | null;
      weekday: Types.Weekday | null;
      firstPayDate: string | null;
      bankHolidayRegion: Types.BankHolidayRegion | null;
      overrides: Array<{ __typename: 'PaydayOverride'; for: string; date: string }>;
      scheduleChange: { __typename: 'PaydayScheduleChange'; on: string; lastPayday: string } | null;
    } | null;
  };
};

export type BatchDeleteOneOffPaymentsMutationVariables = Exact<{
  ids: Array<string | number> | string | number;
}>;

export type BatchDeleteOneOffPaymentsMutation = {
  batchDeleteOneOffPayments: {
    __typename: 'DeleteOneOffPaymentsResponse';
    success: boolean;
    balanceChange: number;
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    };
  };
};

export type BatchDeleteRecurringPaymentsMutationVariables = Exact<{
  ids: Array<string | number> | string | number;
}>;

export type BatchDeleteRecurringPaymentsMutation = {
  batchDeleteRecurringPayments: {
    __typename: 'DeleteRecurringPaymentsResponse';
    success: boolean;
    changedNotes: Array<{
      __typename: 'Note';
      id: string;
      body: string;
      color: Types.NoteColor;
      date: string | null;
      remind: Array<number>;
      repeat: Types.NoteRepeat;
      payment: string | null;
      createdAt: string;
      updatedAt: string;
    }>;
  };
};

export type CreateOneOffPaymentMutationVariables = Exact<{
  input: Types.CreateOneOffPaymentInput;
}>;

export type CreateOneOffPaymentMutation = {
  createOneOffPayment: {
    __typename: 'CreateOneOffPaymentResponse';
    oneOffPayment: {
      __typename: 'OneOffPayment';
      id: string;
      name: string;
      amount: number;
      dueDate: string;
      type: Types.PaymentType;
      category: Types.PaymentCategory;
      paidAt: string | null;
      balanceChange: number | null;
      paidAccount: string | null;
      account: string | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
    };
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    };
  };
};

export type CreateRecurringPaymentMutationVariables = Exact<{
  input: Types.CreateRecurringPaymentInput;
}>;

export type CreateRecurringPaymentMutation = {
  createRecurringPayment: {
    __typename: 'RecurringPaymentResponse';
    recurringPayment: {
      __typename: 'RecurringPayment';
      id: string;
      name: string;
      amount: number;
      category: Types.PaymentCategory;
      frequency: Types.PaymentFrequency;
      type: Types.PaymentType;
      firstPaymentDate: string;
      lastPaymentDate: string | null;
      nextDueDate: string | null;
      renewalDate: string | null;
      account: string | null;
      paysInto: string | null;
      nonWorkingDay: Types.NonWorkingDay | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      thisCycle: Array<{
        __typename: 'PaymentRecord';
        id: string;
        kind: Types.PaymentRecordKind;
        dates: Array<string>;
        balanceChange: number;
      }>;
      debt: {
        __typename: 'Debt';
        balance: number;
        startingBalance: number | null;
        apr: number;
        balanceUpdatedAt: string | null;
        paidOffThisCycle: number;
        accrued: number;
        accruedTo: string | null;
        rateEndsOn: string | null;
      } | null;
    } | null;
  };
};

export type OneOffPaymentFieldsFragment = {
  __typename: 'OneOffPayment';
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  type: Types.PaymentType;
  category: Types.PaymentCategory;
  paidAt: string | null;
  balanceChange: number | null;
  paidAccount: string | null;
  account: string | null;
  iconUrl: string | null;
  dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
};

export type PaymentHistoryQueryVariables = Exact<{
  id: string | number;
  year: number;
}>;

export type PaymentHistoryQuery = {
  recurringPayment: {
    __typename: 'RecurringPayment';
    id: string;
    historyYears: Array<number>;
    history: Array<{
      __typename: 'PaymentRecord';
      id: string;
      kind: Types.PaymentRecordKind;
      dates: Array<string>;
      balanceChange: number;
      account: string | null;
      open: boolean;
      createdAt: string;
      debt: {
        __typename: 'PaymentRecordDebt';
        interest: number;
        reduction: number;
        balanceAfter: number;
      } | null;
    }>;
  } | null;
};

export type RecurringPaymentFieldsFragment = {
  __typename: 'RecurringPayment';
  id: string;
  name: string;
  amount: number;
  category: Types.PaymentCategory;
  frequency: Types.PaymentFrequency;
  type: Types.PaymentType;
  firstPaymentDate: string;
  lastPaymentDate: string | null;
  nextDueDate: string | null;
  renewalDate: string | null;
  account: string | null;
  paysInto: string | null;
  nonWorkingDay: Types.NonWorkingDay | null;
  iconUrl: string | null;
  dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
  renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
  thisCycle: Array<{
    __typename: 'PaymentRecord';
    id: string;
    kind: Types.PaymentRecordKind;
    dates: Array<string>;
    balanceChange: number;
  }>;
  debt: {
    __typename: 'Debt';
    balance: number;
    startingBalance: number | null;
    apr: number;
    balanceUpdatedAt: string | null;
    paidOffThisCycle: number;
    accrued: number;
    accruedTo: string | null;
    rateEndsOn: string | null;
  } | null;
};

export type UpdateOneOffPaymentMutationVariables = Exact<{
  id: string | number;
  input: Types.UpdateOneOffPaymentInput;
}>;

export type UpdateOneOffPaymentMutation = {
  updateOneOffPayment: {
    __typename: 'UpdateOneOffPaymentResponse';
    balanceChange: number;
    oneOffPayment: {
      __typename: 'OneOffPayment';
      id: string;
      name: string;
      amount: number;
      dueDate: string;
      type: Types.PaymentType;
      category: Types.PaymentCategory;
      paidAt: string | null;
      balanceChange: number | null;
      paidAccount: string | null;
      account: string | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
    } | null;
    budget: {
      __typename: 'Budget';
      id: string;
      bankBalance: number;
      accounts: Array<{
        __typename: 'Account';
        id: string;
        name: string;
        kind: Types.AccountKind;
        balance: number;
        counts: boolean;
        paidInto: boolean;
        purpose: string | null;
        iconUrl: string | null;
        balanceUpdatedAt: string;
        interest: {
          __typename: 'AccountInterest';
          rate: number;
          frequency: Types.InterestFrequency | null;
          day: number | null;
          nextDate: string | null;
          accrued: number;
          accruedTo: string | null;
          added: Array<{
            __typename: 'InterestAdded';
            date: string;
            amount: number;
            balanceAfter: number;
          }>;
        } | null;
      }>;
    };
  };
};

export type UpdateRecurringPaymentMutationVariables = Exact<{
  id: string | number;
  input: Types.UpdateRecurringPaymentInput;
}>;

export type UpdateRecurringPaymentMutation = {
  updateRecurringPayment: {
    __typename: 'RecurringPaymentResponse';
    recurringPayment: {
      __typename: 'RecurringPayment';
      id: string;
      name: string;
      amount: number;
      category: Types.PaymentCategory;
      frequency: Types.PaymentFrequency;
      type: Types.PaymentType;
      firstPaymentDate: string;
      lastPaymentDate: string | null;
      nextDueDate: string | null;
      renewalDate: string | null;
      account: string | null;
      paysInto: string | null;
      nonWorkingDay: Types.NonWorkingDay | null;
      iconUrl: string | null;
      dueReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      renewalReminder: { __typename: 'ReminderTiming'; off: boolean; days: number | null };
      thisCycle: Array<{
        __typename: 'PaymentRecord';
        id: string;
        kind: Types.PaymentRecordKind;
        dates: Array<string>;
        balanceChange: number;
      }>;
      debt: {
        __typename: 'Debt';
        balance: number;
        startingBalance: number | null;
        apr: number;
        balanceUpdatedAt: string | null;
        paidOffThisCycle: number;
        accrued: number;
        accruedTo: string | null;
        rateEndsOn: string | null;
      } | null;
    } | null;
  };
};

export type ReminderSettingsFieldsFragment = {
  __typename: 'ReminderSettings';
  paymentDays: number;
  renewalDays: number;
  payday: boolean;
};

export type ReminderStateFieldsFragment = {
  __typename: 'ReminderState';
  key: string;
  read: boolean;
  cleared: boolean;
  snoozedUntil: string | null;
};

export type CalendarFeedFieldsFragment = {
  __typename: 'CalendarFeed';
  token: string | null;
  payments: boolean;
  paydays: boolean;
  renewals: boolean;
  notes: boolean;
  debtFree: boolean;
  showAmounts: boolean;
};

export type ResetCalendarFeedMutationVariables = Exact<{
  budgetId: string | number;
}>;

export type ResetCalendarFeedMutation = {
  resetCalendarFeed: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      calendarFeed: {
        __typename: 'CalendarFeed';
        token: string | null;
        payments: boolean;
        paydays: boolean;
        renewals: boolean;
        notes: boolean;
        debtFree: boolean;
        showAmounts: boolean;
      };
    } | null;
  };
};

export type UpdateCalendarFeedMutationVariables = Exact<{
  input: Types.UpdateCalendarFeedInput;
}>;

export type UpdateCalendarFeedMutation = {
  updateCalendarFeed: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      calendarFeed: {
        __typename: 'CalendarFeed';
        token: string | null;
        payments: boolean;
        paydays: boolean;
        renewals: boolean;
        notes: boolean;
        debtFree: boolean;
        showAmounts: boolean;
      };
    } | null;
  };
};

export type UpdateReminderSettingsMutationVariables = Exact<{
  input: Types.UpdateReminderSettingsInput;
}>;

export type UpdateReminderSettingsMutation = {
  updateReminderSettings: {
    __typename: 'BudgetResponse';
    budget: {
      __typename: 'Budget';
      id: string;
      reminderSettings: {
        __typename: 'ReminderSettings';
        paymentDays: number;
        renewalDays: number;
        payday: boolean;
      };
    } | null;
  };
};

export type UpdateRemindersMutationVariables = Exact<{
  input: Types.UpdateRemindersInput;
}>;

export type UpdateRemindersMutation = {
  updateReminders: {
    __typename: 'ReminderStatesResponse';
    states: Array<{
      __typename: 'ReminderState';
      key: string;
      read: boolean;
      cleared: boolean;
      snoozedUntil: string | null;
    }>;
  };
};

export type ChangePasswordMutationVariables = Exact<{
  currentPassword: string;
  newPassword: string;
}>;

export type ChangePasswordMutation = {
  changePassword: { __typename: 'UserResponse'; success: boolean };
};

export type CurrentUserQueryVariables = Exact<{ [key: string]: never }>;

export type CurrentUserQuery = {
  tokenFindUser: {
    __typename: 'User';
    id: string;
    budget: string | null;
    email: string;
    firstName: string;
    surname: string;
    theme: Types.ThemePreference | null;
    accent: string | null;
    tourSeen: boolean;
  } | null;
};

export type DeleteCurrentUserMutationVariables = Exact<{
  currentPassword?: string | null | undefined;
}>;

export type DeleteCurrentUserMutation = {
  deleteCurrentUser: { __typename: 'UserResponse'; success: boolean };
};

export type MarkTourSeenMutationVariables = Exact<{ [key: string]: never }>;

export type MarkTourSeenMutation = {
  markTourSeen: {
    __typename: 'UserResponse';
    user: { __typename: 'User'; id: string; tourSeen: boolean } | null;
  };
};

export type UpdateCurrentUserMutationVariables = Exact<{
  input: Types.UserDetailsInput;
  currentPassword?: string | null | undefined;
}>;

export type UpdateCurrentUserMutation = {
  updateCurrentUser: {
    __typename: 'UserResponse';
    user: {
      __typename: 'User';
      id: string;
      email: string;
      firstName: string;
      surname: string;
    } | null;
  };
};

export type UpdatePreferencesMutationVariables = Exact<{
  theme?: Types.ThemePreference | null | undefined;
  accent?: string | null | undefined;
}>;

export type UpdatePreferencesMutation = {
  updatePreferences: {
    __typename: 'UserResponse';
    user: {
      __typename: 'User';
      id: string;
      theme: Types.ThemePreference | null;
      accent: string | null;
    } | null;
  };
};

export type UserFieldsFragment = {
  __typename: 'User';
  id: string;
  budget: string | null;
  email: string;
  firstName: string;
  surname: string;
  theme: Types.ThemePreference | null;
  accent: string | null;
  tourSeen: boolean;
};

export const UserFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'UserFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'User' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'budget' } },
          { kind: 'Field', name: { kind: 'Name', value: 'email' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'surname' } },
          { kind: 'Field', name: { kind: 'Name', value: 'theme' } },
          { kind: 'Field', name: { kind: 'Name', value: 'accent' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tourSeen' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UserFieldsFragment, unknown>;
export const AuthSessionFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AuthSession' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'AuthData' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tokenExpiration' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'user' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'UserFields' } }]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'UserFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'User' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'budget' } },
          { kind: 'Field', name: { kind: 'Name', value: 'email' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'surname' } },
          { kind: 'Field', name: { kind: 'Name', value: 'theme' } },
          { kind: 'Field', name: { kind: 'Name', value: 'accent' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tourSeen' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<AuthSessionFragment, unknown>;
export const AccountFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<AccountFieldsFragment, unknown>;
export const PaydayFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PaydayFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Payday' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dayOfMonth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weekday' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPayDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankHolidayRegion' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'overrides' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'for' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'scheduleChange' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'on' } },
                { kind: 'Field', name: { kind: 'Name', value: 'lastPayday' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PaydayFieldsFragment, unknown>;
export const RecurringPaymentFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<RecurringPaymentFieldsFragment, unknown>;
export const OneOffPaymentFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<OneOffPaymentFieldsFragment, unknown>;
export const NoteFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'NoteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Note' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'body' } },
          { kind: 'Field', name: { kind: 'Name', value: 'color' } },
          { kind: 'Field', name: { kind: 'Name', value: 'date' } },
          { kind: 'Field', name: { kind: 'Name', value: 'remind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'repeat' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payment' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<NoteFieldsFragment, unknown>;
export const ReminderSettingsFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderSettingsFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderSettings' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'paymentDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payday' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ReminderSettingsFieldsFragment, unknown>;
export const ReminderStateFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderStateFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderState' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'key' } },
          { kind: 'Field', name: { kind: 'Name', value: 'read' } },
          { kind: 'Field', name: { kind: 'Name', value: 'cleared' } },
          { kind: 'Field', name: { kind: 'Name', value: 'snoozedUntil' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ReminderStateFieldsFragment, unknown>;
export const CalendarFeedFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'CalendarFeedFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'CalendarFeed' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payments' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paydays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewals' } },
          { kind: 'Field', name: { kind: 'Name', value: 'notes' } },
          { kind: 'Field', name: { kind: 'Name', value: 'debtFree' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showAmounts' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CalendarFeedFieldsFragment, unknown>;
export const BudgetFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'BudgetFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Budget' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'accounts' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'AccountFields' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'monthlyIncome' } },
          { kind: 'Field', name: { kind: 'Name', value: 'cycleStartedOn' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'payday' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'PaydayFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'recurringPayments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'RecurringPaymentFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'oneOffPayments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'OneOffPaymentFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'notes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'NoteFields' } }]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'reminderSettings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'ReminderSettingsFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'reminderStates' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'ReminderStateFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'calendarFeed' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'CalendarFeedFields' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PaydayFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Payday' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dayOfMonth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weekday' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPayDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankHolidayRegion' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'overrides' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'for' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'scheduleChange' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'on' } },
                { kind: 'Field', name: { kind: 'Name', value: 'lastPayday' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'NoteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Note' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'body' } },
          { kind: 'Field', name: { kind: 'Name', value: 'color' } },
          { kind: 'Field', name: { kind: 'Name', value: 'date' } },
          { kind: 'Field', name: { kind: 'Name', value: 'remind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'repeat' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payment' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderSettingsFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderSettings' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'paymentDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payday' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderStateFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderState' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'key' } },
          { kind: 'Field', name: { kind: 'Name', value: 'read' } },
          { kind: 'Field', name: { kind: 'Name', value: 'cleared' } },
          { kind: 'Field', name: { kind: 'Name', value: 'snoozedUntil' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'CalendarFeedFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'CalendarFeed' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payments' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paydays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewals' } },
          { kind: 'Field', name: { kind: 'Name', value: 'notes' } },
          { kind: 'Field', name: { kind: 'Name', value: 'debtFree' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showAmounts' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<BudgetFieldsFragment, unknown>;
export const PayCycleFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PayCycleFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'PayCycle' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'start' } },
          { kind: 'Field', name: { kind: 'Name', value: 'end' } },
          { kind: 'Field', name: { kind: 'Name', value: 'recordedFrom' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'payments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'recurringPaymentId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'category' } },
                { kind: 'Field', name: { kind: 'Name', value: 'type' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                { kind: 'Field', name: { kind: 'Name', value: 'estimated' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
                { kind: 'Field', name: { kind: 'Name', value: 'account' } },
                { kind: 'Field', name: { kind: 'Name', value: 'keptOut' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PayCycleFieldsFragment, unknown>;
export const AccountHistoryDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'AccountHistory' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'year' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'account' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'historyYears' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'history' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'year' },
                      value: { kind: 'Variable', name: { kind: 'Name', value: 'year' } }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'change' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<AccountHistoryQuery, AccountHistoryQueryVariables>;
export const AssignPaymentAccountsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AssignPaymentAccounts' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'AssignPaymentAccountsInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'assignPaymentAccounts' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'recurringPayments' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'RecurringPaymentFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<AssignPaymentAccountsMutation, AssignPaymentAccountsMutationVariables>;
export const CatchUpInterestDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CatchUpInterest' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'budgetId' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'catchUpInterest' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'budgetId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'budgetId' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CatchUpInterestMutation, CatchUpInterestMutationVariables>;
export const CreateAccountDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateAccount' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'CreateAccountInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createAccount' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'account' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'AccountFields' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'recurringPayments' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'RecurringPaymentFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CreateAccountMutation, CreateAccountMutationVariables>;
export const DeleteAccountDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteAccount' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteAccount' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'recurringPayments' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'RecurringPaymentFields' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'oneOffPayments' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'OneOffPaymentFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<DeleteAccountMutation, DeleteAccountMutationVariables>;
export const UpdateAccountDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateAccount' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateAccountInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateAccount' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'account' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'AccountFields' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'recurringPayments' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'RecurringPaymentFields' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'oneOffPayments' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'OneOffPaymentFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdateAccountMutation, UpdateAccountMutationVariables>;
export const UpdateAccountBalancesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateAccountBalances' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateAccountBalancesInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateAccountBalances' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdateAccountBalancesMutation, UpdateAccountBalancesMutationVariables>;
export const LoginDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'Login' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'email' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'password' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'login' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'email' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'email' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'password' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'password' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'AuthSession' } }]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'UserFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'User' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'budget' } },
          { kind: 'Field', name: { kind: 'Name', value: 'email' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'surname' } },
          { kind: 'Field', name: { kind: 'Name', value: 'theme' } },
          { kind: 'Field', name: { kind: 'Name', value: 'accent' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tourSeen' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AuthSession' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'AuthData' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tokenExpiration' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'user' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'UserFields' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<LoginMutation, LoginMutationVariables>;
export const LogoutDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'Logout' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'logout' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'Field', name: { kind: 'Name', value: 'success' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<LogoutMutation, LogoutMutationVariables>;
export const LogoutEverywhereDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'LogoutEverywhere' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'logoutEverywhere' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'Field', name: { kind: 'Name', value: 'success' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<LogoutEverywhereMutation, LogoutEverywhereMutationVariables>;
export const PasswordResetTokenValidDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PasswordResetTokenValid' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'token' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'passwordResetTokenValid' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'token' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'token' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'valid' } },
                { kind: 'Field', name: { kind: 'Name', value: 'email' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PasswordResetTokenValidQuery, PasswordResetTokenValidQueryVariables>;
export const RefreshSessionDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'RefreshSession' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'refreshSession' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'AuthSession' } }]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'UserFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'User' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'budget' } },
          { kind: 'Field', name: { kind: 'Name', value: 'email' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'surname' } },
          { kind: 'Field', name: { kind: 'Name', value: 'theme' } },
          { kind: 'Field', name: { kind: 'Name', value: 'accent' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tourSeen' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AuthSession' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'AuthData' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tokenExpiration' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'user' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'UserFields' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<RefreshSessionMutation, RefreshSessionMutationVariables>;
export const RegisterAndLoginDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'RegisterAndLogin' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'RegisterInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'registerAndLogin' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'AuthSession' } }]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'UserFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'User' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'budget' } },
          { kind: 'Field', name: { kind: 'Name', value: 'email' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'surname' } },
          { kind: 'Field', name: { kind: 'Name', value: 'theme' } },
          { kind: 'Field', name: { kind: 'Name', value: 'accent' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tourSeen' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AuthSession' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'AuthData' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tokenExpiration' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'user' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'UserFields' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<RegisterAndLoginMutation, RegisterAndLoginMutationVariables>;
export const RequestPasswordResetDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'RequestPasswordReset' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'email' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'requestPasswordReset' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'email' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'email' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'Field', name: { kind: 'Name', value: 'success' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<RequestPasswordResetMutation, RequestPasswordResetMutationVariables>;
export const ResetPasswordDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'ResetPassword' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'token' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'password' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'resetPassword' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'token' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'token' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'password' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'password' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'AuthSession' } }]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'UserFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'User' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'budget' } },
          { kind: 'Field', name: { kind: 'Name', value: 'email' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'surname' } },
          { kind: 'Field', name: { kind: 'Name', value: 'theme' } },
          { kind: 'Field', name: { kind: 'Name', value: 'accent' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tourSeen' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AuthSession' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'AuthData' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tokenExpiration' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'user' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'UserFields' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ResetPasswordMutation, ResetPasswordMutationVariables>;
export const BudgetDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Budget' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'budget' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'BudgetFields' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PaydayFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Payday' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dayOfMonth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weekday' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPayDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankHolidayRegion' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'overrides' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'for' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'scheduleChange' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'on' } },
                { kind: 'Field', name: { kind: 'Name', value: 'lastPayday' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'NoteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Note' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'body' } },
          { kind: 'Field', name: { kind: 'Name', value: 'color' } },
          { kind: 'Field', name: { kind: 'Name', value: 'date' } },
          { kind: 'Field', name: { kind: 'Name', value: 'remind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'repeat' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payment' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderSettingsFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderSettings' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'paymentDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payday' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderStateFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderState' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'key' } },
          { kind: 'Field', name: { kind: 'Name', value: 'read' } },
          { kind: 'Field', name: { kind: 'Name', value: 'cleared' } },
          { kind: 'Field', name: { kind: 'Name', value: 'snoozedUntil' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'CalendarFeedFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'CalendarFeed' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payments' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paydays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewals' } },
          { kind: 'Field', name: { kind: 'Name', value: 'notes' } },
          { kind: 'Field', name: { kind: 'Name', value: 'debtFree' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showAmounts' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'BudgetFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Budget' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'accounts' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'AccountFields' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'monthlyIncome' } },
          { kind: 'Field', name: { kind: 'Name', value: 'cycleStartedOn' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'payday' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'PaydayFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'recurringPayments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'RecurringPaymentFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'oneOffPayments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'OneOffPaymentFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'notes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'NoteFields' } }]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'reminderSettings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'ReminderSettingsFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'reminderStates' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'ReminderStateFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'calendarFeed' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'CalendarFeedFields' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<BudgetQuery, BudgetQueryVariables>;
export const CreateBudgetDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateBudget' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'CreateBudgetInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createBudget' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'BudgetFields' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PaydayFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Payday' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dayOfMonth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weekday' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPayDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankHolidayRegion' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'overrides' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'for' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'scheduleChange' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'on' } },
                { kind: 'Field', name: { kind: 'Name', value: 'lastPayday' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'NoteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Note' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'body' } },
          { kind: 'Field', name: { kind: 'Name', value: 'color' } },
          { kind: 'Field', name: { kind: 'Name', value: 'date' } },
          { kind: 'Field', name: { kind: 'Name', value: 'remind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'repeat' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payment' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderSettingsFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderSettings' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'paymentDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payday' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderStateFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderState' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'key' } },
          { kind: 'Field', name: { kind: 'Name', value: 'read' } },
          { kind: 'Field', name: { kind: 'Name', value: 'cleared' } },
          { kind: 'Field', name: { kind: 'Name', value: 'snoozedUntil' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'CalendarFeedFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'CalendarFeed' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payments' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paydays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewals' } },
          { kind: 'Field', name: { kind: 'Name', value: 'notes' } },
          { kind: 'Field', name: { kind: 'Name', value: 'debtFree' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showAmounts' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'BudgetFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Budget' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'accounts' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'AccountFields' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'monthlyIncome' } },
          { kind: 'Field', name: { kind: 'Name', value: 'cycleStartedOn' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'payday' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'PaydayFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'recurringPayments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'RecurringPaymentFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'oneOffPayments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'OneOffPaymentFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'notes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'NoteFields' } }]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'reminderSettings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'ReminderSettingsFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'reminderStates' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'ReminderStateFields' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'calendarFeed' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'CalendarFeedFields' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CreateBudgetMutation, CreateBudgetMutationVariables>;
export const LogDebtOverpaymentDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'LogDebtOverpayment' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'LogDebtOverpaymentInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'logDebtOverpayment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'recordId' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedRecurringPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'RecurringPaymentFields' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<LogDebtOverpaymentMutation, LogDebtOverpaymentMutationVariables>;
export const MarkPaymentsPaidDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'MarkPaymentsPaid' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'MarkPaymentsPaidInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'markPaymentsPaid' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedRecurringPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'RecurringPaymentFields' }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedOneOffPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'OneOffPaymentFields' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<MarkPaymentsPaidMutation, MarkPaymentsPaidMutationVariables>;
export const MarkPaymentsUnpaidDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'MarkPaymentsUnpaid' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'MarkPaymentsUnpaidInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'markPaymentsUnpaid' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedRecurringPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'RecurringPaymentFields' }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedOneOffPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'OneOffPaymentFields' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<MarkPaymentsUnpaidMutation, MarkPaymentsUnpaidMutationVariables>;
export const SkipRecurringPaymentsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'SkipRecurringPayments' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'SkipRecurringPaymentsInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'skipRecurringPayments' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedRecurringPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'RecurringPaymentFields' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<SkipRecurringPaymentsMutation, SkipRecurringPaymentsMutationVariables>;
export const SpendingDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'Spending' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'budget' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'payCycles' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'PayCycleFields' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PayCycleFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'PayCycle' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'start' } },
          { kind: 'Field', name: { kind: 'Name', value: 'end' } },
          { kind: 'Field', name: { kind: 'Name', value: 'recordedFrom' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'payments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'recurringPaymentId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'category' } },
                { kind: 'Field', name: { kind: 'Name', value: 'type' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                { kind: 'Field', name: { kind: 'Name', value: 'estimated' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
                { kind: 'Field', name: { kind: 'Name', value: 'account' } },
                { kind: 'Field', name: { kind: 'Name', value: 'keptOut' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<SpendingQuery, SpendingQueryVariables>;
export const StartPaydayCycleDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'StartPaydayCycle' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'StartPaydayCycleInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'startPaydayCycle' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      },
                      { kind: 'Field', name: { kind: 'Name', value: 'cycleStartedOn' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'recurringPayments' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'RecurringPaymentFields' }
                            }
                          ]
                        }
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'oneOffPayments' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'OneOffPaymentFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<StartPaydayCycleMutation, StartPaydayCycleMutationVariables>;
export const UndoDebtOverpaymentDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UndoDebtOverpayment' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UndoDebtOverpaymentInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'undoDebtOverpayment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedRecurringPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'RecurringPaymentFields' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UndoDebtOverpaymentMutation, UndoDebtOverpaymentMutationVariables>;
export const UpdateBudgetDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateBudget' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateBudgetInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateBudget' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'monthlyIncome' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdateBudgetMutation, UpdateBudgetMutationVariables>;
export const UpdatePaidCategoryDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdatePaidCategory' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'ids' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'ListType',
              type: {
                kind: 'NonNullType',
                type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
              }
            }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'category' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'PaymentCategory' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updatePaidCategory' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'ids' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'ids' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'category' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'category' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'payCycles' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'PayCycleFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedRecurringPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'category' } }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedOneOffPayments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'category' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PayCycleFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'PayCycle' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'start' } },
          { kind: 'Field', name: { kind: 'Name', value: 'end' } },
          { kind: 'Field', name: { kind: 'Name', value: 'recordedFrom' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'payments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'recurringPaymentId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'category' } },
                { kind: 'Field', name: { kind: 'Name', value: 'type' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                { kind: 'Field', name: { kind: 'Name', value: 'estimated' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
                { kind: 'Field', name: { kind: 'Name', value: 'account' } },
                { kind: 'Field', name: { kind: 'Name', value: 'keptOut' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdatePaidCategoryMutation, UpdatePaidCategoryMutationVariables>;
export const CreateNoteDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateNote' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'CreateNoteInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createNote' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'note' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'NoteFields' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'NoteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Note' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'body' } },
          { kind: 'Field', name: { kind: 'Name', value: 'color' } },
          { kind: 'Field', name: { kind: 'Name', value: 'date' } },
          { kind: 'Field', name: { kind: 'Name', value: 'remind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'repeat' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payment' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CreateNoteMutation, CreateNoteMutationVariables>;
export const DeleteNoteDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteNote' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteNote' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'Field', name: { kind: 'Name', value: 'success' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<DeleteNoteMutation, DeleteNoteMutationVariables>;
export const UpdateNoteDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateNote' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateNoteInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateNote' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'note' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'NoteFields' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'NoteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Note' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'body' } },
          { kind: 'Field', name: { kind: 'Name', value: 'color' } },
          { kind: 'Field', name: { kind: 'Name', value: 'date' } },
          { kind: 'Field', name: { kind: 'Name', value: 'remind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'repeat' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payment' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdateNoteMutation, UpdateNoteMutationVariables>;
export const SetPaydayOverrideDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'SetPaydayOverride' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'for' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'date' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'setPaydayOverride' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'for' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'for' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'date' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'date' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'payday' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'PaydayFields' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PaydayFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Payday' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dayOfMonth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weekday' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPayDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankHolidayRegion' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'overrides' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'for' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'scheduleChange' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'on' } },
                { kind: 'Field', name: { kind: 'Name', value: 'lastPayday' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<SetPaydayOverrideMutation, SetPaydayOverrideMutationVariables>;
export const UpdatePaydayDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdatePayday' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'PaydayInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updatePayday' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'payday' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'PaydayFields' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'PaydayFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Payday' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dayOfMonth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weekday' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPayDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'bankHolidayRegion' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'overrides' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'for' } },
                { kind: 'Field', name: { kind: 'Name', value: 'date' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'scheduleChange' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'on' } },
                { kind: 'Field', name: { kind: 'Name', value: 'lastPayday' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdatePaydayMutation, UpdatePaydayMutationVariables>;
export const BatchDeleteOneOffPaymentsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'BatchDeleteOneOffPayments' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'ids' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'ListType',
              type: {
                kind: 'NonNullType',
                type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
              }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'batchDeleteOneOffPayments' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'ids' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'ids' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'success' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  BatchDeleteOneOffPaymentsMutation,
  BatchDeleteOneOffPaymentsMutationVariables
>;
export const BatchDeleteRecurringPaymentsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'BatchDeleteRecurringPayments' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'ids' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'ListType',
              type: {
                kind: 'NonNullType',
                type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
              }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'batchDeleteRecurringPayments' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'ids' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'ids' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'success' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'changedNotes' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'NoteFields' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'NoteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Note' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'body' } },
          { kind: 'Field', name: { kind: 'Name', value: 'color' } },
          { kind: 'Field', name: { kind: 'Name', value: 'date' } },
          { kind: 'Field', name: { kind: 'Name', value: 'remind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'repeat' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payment' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  BatchDeleteRecurringPaymentsMutation,
  BatchDeleteRecurringPaymentsMutationVariables
>;
export const CreateOneOffPaymentDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateOneOffPayment' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'CreateOneOffPaymentInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createOneOffPayment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'oneOffPayment' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'OneOffPaymentFields' }
                      }
                    ]
                  }
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CreateOneOffPaymentMutation, CreateOneOffPaymentMutationVariables>;
export const CreateRecurringPaymentDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateRecurringPayment' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'CreateRecurringPaymentInput' }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createRecurringPayment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'recurringPayment' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'RecurringPaymentFields' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  CreateRecurringPaymentMutation,
  CreateRecurringPaymentMutationVariables
>;
export const PaymentHistoryDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'PaymentHistory' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'year' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'Int' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'recurringPayment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'historyYears' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'history' },
                  arguments: [
                    {
                      kind: 'Argument',
                      name: { kind: 'Name', value: 'year' },
                      value: { kind: 'Variable', name: { kind: 'Name', value: 'year' } }
                    }
                  ],
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'account' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'open' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'debt' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'interest' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'reduction' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<PaymentHistoryQuery, PaymentHistoryQueryVariables>;
export const UpdateOneOffPaymentDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateOneOffPayment' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateOneOffPaymentInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateOneOffPayment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'oneOffPayment' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'OneOffPaymentFields' }
                      }
                    ]
                  }
                },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'bankBalance' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'accounts' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'AccountFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'OneOffPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'OneOffPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidAccount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'AccountFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Account' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
          { kind: 'Field', name: { kind: 'Name', value: 'counts' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paidInto' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'interest' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'rate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
                { kind: 'Field', name: { kind: 'Name', value: 'day' } },
                { kind: 'Field', name: { kind: 'Name', value: 'nextDate' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'added' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'date' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'balanceAfter' } }
                    ]
                  }
                }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'purpose' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdateOneOffPaymentMutation, UpdateOneOffPaymentMutationVariables>;
export const UpdateRecurringPaymentDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateRecurringPayment' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'UpdateRecurringPaymentInput' }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateRecurringPayment' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'recurringPayment' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'RecurringPaymentFields' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'RecurringPaymentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'RecurringPayment' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'amount' } },
          { kind: 'Field', name: { kind: 'Name', value: 'category' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frequency' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lastPaymentDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nextDueDate' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDate' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'dueReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'renewalReminder' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'off' } },
                { kind: 'Field', name: { kind: 'Name', value: 'days' } }
              ]
            }
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'thisCycle' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'dates' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceChange' } }
              ]
            }
          },
          { kind: 'Field', name: { kind: 'Name', value: 'account' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paysInto' } },
          { kind: 'Field', name: { kind: 'Name', value: 'nonWorkingDay' } },
          { kind: 'Field', name: { kind: 'Name', value: 'iconUrl' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'debt' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'balance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startingBalance' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apr' } },
                { kind: 'Field', name: { kind: 'Name', value: 'balanceUpdatedAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'paidOffThisCycle' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accrued' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accruedTo' } },
                { kind: 'Field', name: { kind: 'Name', value: 'rateEndsOn' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  UpdateRecurringPaymentMutation,
  UpdateRecurringPaymentMutationVariables
>;
export const ResetCalendarFeedDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'ResetCalendarFeed' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'budgetId' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ID' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'resetCalendarFeed' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'budgetId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'budgetId' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'calendarFeed' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'CalendarFeedFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'CalendarFeedFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'CalendarFeed' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payments' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paydays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewals' } },
          { kind: 'Field', name: { kind: 'Name', value: 'notes' } },
          { kind: 'Field', name: { kind: 'Name', value: 'debtFree' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showAmounts' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ResetCalendarFeedMutation, ResetCalendarFeedMutationVariables>;
export const UpdateCalendarFeedDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateCalendarFeed' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateCalendarFeedInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateCalendarFeed' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'calendarFeed' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'CalendarFeedFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'CalendarFeedFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'CalendarFeed' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'token' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payments' } },
          { kind: 'Field', name: { kind: 'Name', value: 'paydays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewals' } },
          { kind: 'Field', name: { kind: 'Name', value: 'notes' } },
          { kind: 'Field', name: { kind: 'Name', value: 'debtFree' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showAmounts' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdateCalendarFeedMutation, UpdateCalendarFeedMutationVariables>;
export const UpdateReminderSettingsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateReminderSettings' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: {
              kind: 'NamedType',
              name: { kind: 'Name', value: 'UpdateReminderSettingsInput' }
            }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateReminderSettings' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'budget' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'reminderSettings' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            {
                              kind: 'FragmentSpread',
                              name: { kind: 'Name', value: 'ReminderSettingsFields' }
                            }
                          ]
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderSettingsFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderSettings' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'paymentDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'renewalDays' } },
          { kind: 'Field', name: { kind: 'Name', value: 'payday' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  UpdateReminderSettingsMutation,
  UpdateReminderSettingsMutationVariables
>;
export const UpdateRemindersDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateReminders' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateRemindersInput' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateReminders' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'states' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      {
                        kind: 'FragmentSpread',
                        name: { kind: 'Name', value: 'ReminderStateFields' }
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ReminderStateFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ReminderState' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'key' } },
          { kind: 'Field', name: { kind: 'Name', value: 'read' } },
          { kind: 'Field', name: { kind: 'Name', value: 'cleared' } },
          { kind: 'Field', name: { kind: 'Name', value: 'snoozedUntil' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdateRemindersMutation, UpdateRemindersMutationVariables>;
export const ChangePasswordDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'ChangePassword' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'currentPassword' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'newPassword' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'changePassword' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'currentPassword' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'currentPassword' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'newPassword' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'newPassword' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'Field', name: { kind: 'Name', value: 'success' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<ChangePasswordMutation, ChangePasswordMutationVariables>;
export const CurrentUserDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'CurrentUser' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'tokenFindUser' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'UserFields' } }]
            }
          }
        ]
      }
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'UserFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'User' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'budget' } },
          { kind: 'Field', name: { kind: 'Name', value: 'email' } },
          { kind: 'Field', name: { kind: 'Name', value: 'firstName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'surname' } },
          { kind: 'Field', name: { kind: 'Name', value: 'theme' } },
          { kind: 'Field', name: { kind: 'Name', value: 'accent' } },
          { kind: 'Field', name: { kind: 'Name', value: 'tourSeen' } }
        ]
      }
    }
  ]
} as unknown as DocumentNode<CurrentUserQuery, CurrentUserQueryVariables>;
export const DeleteCurrentUserDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteCurrentUser' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'currentPassword' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteCurrentUser' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'currentPassword' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'currentPassword' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'Field', name: { kind: 'Name', value: 'success' } }]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<DeleteCurrentUserMutation, DeleteCurrentUserMutationVariables>;
export const MarkTourSeenDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'MarkTourSeen' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'markTourSeen' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'user' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'tourSeen' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<MarkTourSeenMutation, MarkTourSeenMutationVariables>;
export const UpdateCurrentUserDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateCurrentUser' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UserDetailsInput' } }
          }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'currentPassword' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateCurrentUser' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'currentPassword' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'currentPassword' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'user' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'email' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'firstName' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'surname' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdateCurrentUserMutation, UpdateCurrentUserMutationVariables>;
export const UpdatePreferencesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdatePreferences' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'theme' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'ThemePreference' } }
        },
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'accent' } },
          type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updatePreferences' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'theme' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'theme' } }
              },
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'accent' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'accent' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'user' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'theme' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'accent' } }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<UpdatePreferencesMutation, UpdatePreferencesMutationVariables>;
