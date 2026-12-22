import { BankHolidayRegion, PayFrequency, PaydayType, Weekday } from '~/graphql/generated';

// How someone is paid, as stored on the budget's payday
export interface PaydayConfig {
  frequency: PayFrequency;
  type: PaydayType;
  dayOfMonth?: number | null;
  weekday?: Weekday | null;
  firstPayDate?: string | null;
  bankHolidayRegion?: BankHolidayRegion | null;
  // Single paydays moved by the user: `for` is the date the rule gives, `date` is when pay arrives
  overrides?: readonly { for: string; date: string }[] | null;
  // The day the schedule last changed, and the latest payday before that: the new schedule only
  // gives paydays from the change on
  scheduleChange?: { on: string; lastPayday: string } | null;
}

// An entry from https://www.gov.uk/bank-holidays.json
export interface BankHoliday {
  title: string;
  date: string;
  notes: string;
  bunting: boolean;
}
