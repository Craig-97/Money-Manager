import { Calendar, Check, PenLine, Plus, TriangleAlert, X } from 'lucide-react';
import { SignToggle } from '~/components/form';
import { tourTarget } from '~/components/tour';
import { Button, HeroTile } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatShortDate } from '~/lib/dates';
import { formatBalance, formatMoney, formatPayment, plural, splitPence } from '~/lib/format';
import { usePaymentDialogStore } from '~/state/paymentDialog';
import { Dashboard } from '../../../hooks';
import { PaydayOverrideDialog } from '../../payday/PaydayOverrideDialog';
import { CycleBar } from '../CycleBar';

const heroEditClasses =
  '-my-3 -mr-3 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-hero-muted hover:bg-hero-chip hover:text-hero-text';

/* Mobile: the accent card, with the sum behind free to spend and the cycle bar */
export const MobileHero = ({ dashboard }: { dashboard: Dashboard }) => {
  const {
    summary,
    cycle,
    today,
    days,
    isEmpty,
    bankBalance,
    balanceEditor: editor,
    paydayOverride: override
  } = dashboard;
  const openChooser = usePaymentDialogStore(s => s.openChooser);
  const [whole, pence] = splitPence(summary.freeToSpend);
  // Later one-offs can use up what's left without the account going overdrawn before payday
  const perDay =
    summary.freeToSpend < 0 ? (
      'Nothing left to spend until payday'
    ) : (
      <>
        About{' '}
        <span className="num font-extrabold text-hero-text">
          {formatMoney(summary.perDay, { whole: true })}
        </span>{' '}
        a day until payday
      </>
    );

  return (
    <HeroTile aria-label="Free to spend" size="md" {...tourTarget('free-to-spend')}>
      <div className="relative flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-bold text-hero-muted">Free to spend</h2>
        {override.canChange ? (
          <button
            type="button"
            aria-label={`${summary.daysToPayday} days, ${formatShortDate(cycle.end, today)}. Change this payday`}
            onClick={() => override.setOpen(true)}
            className={cn(
              'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-bold',
              override.moved ? 'bg-hero-text text-hero-ink' : 'bg-hero-chip'
            )}>
            {summary.daysToPayday} days · {formatShortDate(cycle.end, today)}
            <PenLine size={13} strokeWidth={2.25} aria-hidden="true" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-hero-chip px-[11px] py-[7px] text-xs font-bold">
            <Calendar size={13} strokeWidth={2.25} aria-hidden="true" />
            {summary.daysToPayday} days · {formatShortDate(cycle.end, today)}
          </span>
        )}
      </div>
      <div className="relative">
        <p className="num text-[56px] leading-none font-extrabold tracking-[-0.05em]">
          {whole}
          <span className="text-[0.42em] tracking-[-0.02em] text-hero-muted">{pence}</span>
        </p>
        {isEmpty ? (
          <>
            <p className="mt-2.5 text-[13px] font-semibold text-hero-muted">
              Add your payments to see what is free to spend
            </p>
            <Button
              onClick={openChooser}
              className="mt-3.5 border-transparent bg-hero-text text-hero-bg hover:bg-hero-text">
              <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
              Add a payment
            </Button>
          </>
        ) : summary.overdrawn ? (
          <span
            role="status"
            className="mt-2.5 inline-flex h-5 items-center gap-1.5 rounded-full bg-hero-chip px-2.5 text-[11px] font-bold">
            <TriangleAlert size={14} strokeWidth={2.25} aria-hidden="true" />
            Overdrawn before payday
          </span>
        ) : (
          <p className="mt-2.5 text-[13px] font-semibold text-hero-muted">{perDay}</p>
        )}
      </div>

      <div className="relative rounded-[18px] bg-hero-chip px-3.5 py-1.5 text-[13px] font-semibold">
        {editor.editing ? (
          <div className="pt-2 pb-1.5">
            <label htmlFor="balance-edit-mobile" className="text-hero-muted">
              Bank balance
            </label>
            <div className="my-1 flex h-[52px] items-center gap-0.5 rounded-full border-[1.5px] border-hero-text pr-1 pl-3.5">
              <span aria-hidden="true" className="num text-lg font-extrabold text-hero-muted">
                £
              </span>
              <input
                id="balance-edit-mobile"
                autoFocus
                inputMode="decimal"
                value={editor.draft}
                onChange={event => editor.setDraft(event.target.value)}
                onKeyDown={editor.onKeyDown}
                aria-describedby="balance-edit-mobile-hint"
                className="w-full min-w-0 flex-1 border-0 bg-transparent px-1 num text-lg leading-none font-extrabold tracking-[-0.03em] text-hero-text outline-none"
              />
              <SignToggle
                value={editor.draft}
                onChange={editor.setDraft}
                className="size-10 border-hero-muted bg-transparent text-hero-text hover:bg-hero-chip hover:text-hero-text"
              />
              <button
                type="button"
                aria-label="Save bank balance"
                onClick={editor.commit}
                className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-hero-text text-hero-bg">
                <Check size={17} strokeWidth={2.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Cancel editing bank balance"
                onClick={editor.cancel}
                className={cn(heroEditClasses, 'm-0')}>
                <X size={17} strokeWidth={2.25} aria-hidden="true" />
              </button>
            </div>
            <p id="balance-edit-mobile-hint" className="text-xs font-medium text-hero-muted">
              Press Enter to save
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 py-2">
            <span className="text-hero-muted">
              Bank balance
              {dashboard.countedAccounts > 1 ? ` · ${dashboard.countedAccounts} accounts` : ''}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="num font-extrabold">{formatBalance(bankBalance)}</span>
              <button
                type="button"
                aria-label="Edit bank balance"
                onClick={editor.start}
                className={heroEditClasses}>
                <PenLine size={15} aria-hidden="true" />
              </button>
            </span>
          </div>
        )}
        {isEmpty ? null : (
          <>
            <div className="flex justify-between py-2">
              <span className="text-hero-muted">{summary.unpaidCount} due before payday</span>
              <span className="num font-extrabold">{formatPayment(summary.beforePaydayNet)}</span>
            </div>
            {summary.laterCount ? (
              <div className="flex justify-between py-2">
                <span className="text-hero-muted">
                  {plural(summary.laterCount, 'one-off')} after payday
                </span>
                <span className="num font-extrabold">{formatPayment(summary.laterNet)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-hero-chip pt-2.5 pb-2">
              <span className="font-bold">Free to spend</span>
              <span className="num font-extrabold">{formatBalance(summary.freeToSpend)}</span>
            </div>
          </>
        )}
      </div>

      <div className="relative flex flex-col gap-1.5 rounded-[18px] bg-black/24 px-3.5 pt-3 pb-2.5">
        <CycleBar days={days} today={today} tone="hero" className="-mt-2.5 -mb-2" />
        <div className="flex justify-between text-[11px] font-semibold text-hero-muted">
          <span>Paid {formatShortDate(cycle.start, today)}</span>
          <span>
            Payday {formatShortDate(cycle.end, today)}
            {override.moved ? ` · usual ${formatShortDate(override.usual, today)}` : ''}
          </span>
        </div>
      </div>
      {override.canChange ? <PaydayOverrideDialog override={override} /> : null}
    </HeroTile>
  );
};
