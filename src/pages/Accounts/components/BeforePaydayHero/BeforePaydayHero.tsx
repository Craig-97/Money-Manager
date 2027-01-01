import {
  compactHeroFigureClasses,
  heroFigureClasses,
  heroOpClasses,
  HeroTile
} from '~/components/ui';
import { cn } from '~/lib/cn';
import { daysBetween, formatShortDate } from '~/lib/dates';
import { formatBalance, formatMoney, joinNames, plural, splitPence } from '~/lib/format';
import { Accounts } from '../../hooks';

/*
 * What the accounts to spend from that count in free to spend have left by payday, once their own
 * payments go out, named in the line under the figure, with the sum
 * underneath as the Balances view shows its own: balance now − goes out = left at payday, with what
 * comes in added when there is any. Money moving between them doesn't change it.
 */
export const BeforePaydayHero = ({
  accounts: model,
  compact = false
}: {
  accounts: Accounts;
  compact?: boolean;
}) => {
  const { beforePayday, cycle, today } = model;
  const [whole, pence] = splitPence(beforePayday.left);
  const days = Math.max(0, daysBetween(today, cycle.end));
  const figures = [
    { sign: null, label: 'Balance now', value: formatBalance(beforePayday.now) },
    ...(beforePayday.comesIn > 0
      ? [{ sign: '+', label: 'Comes in', value: formatMoney(beforePayday.comesIn) }]
      : []),
    { sign: '−', label: 'Goes out', value: formatMoney(beforePayday.goesOut) },
    {
      sign: '=',
      label: compact ? 'Left' : 'Left at payday',
      value: formatBalance(beforePayday.left)
    }
  ];
  const four = figures.length > 3;
  const across = `Across ${joinNames(beforePayday.counted.map(account => account.name))}, once the payments due before payday go out.`;

  return (
    <HeroTile
      aria-label="Left at payday"
      size={compact ? 'md' : 'lg'}
      className={compact ? 'gap-3.5' : undefined}>
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <h2 className={`font-bold text-hero-muted ${compact ? 'text-[13px]' : 'text-[15px]'}`}>
          Left at payday
        </h2>
        <span className="inline-flex items-center rounded-full bg-hero-chip px-3 py-1.5 text-xs font-bold md:px-3.5 md:py-2 md:text-[13px]">
          Until {formatShortDate(cycle.end, today)} · {plural(days, 'day')}
        </span>
      </div>

      <div className="relative">
        <p
          className={`num leading-[0.95] font-extrabold tracking-[-0.05em] ${compact ? 'text-[52px]' : 'text-[84px]'}`}>
          {whole}
          <span className="text-[0.42em] tracking-[-0.02em] text-hero-muted">{pence}</span>
        </p>
        <p
          className={`font-semibold text-hero-muted ${compact ? 'mt-3 text-[13px] leading-[1.45]' : 'mt-3.5 text-[15px]'}`}>
          {across}
        </p>
      </div>

      {compact || four ? (
        // On a phone the sum drops its signs so each figure has room. Four figures go two by two
        // until the card is wide, each with its sign by its name.
        <div
          role="group"
          aria-label="How it is worked out"
          className={cn(
            'relative mt-auto grid gap-2',
            four ? 'grid-cols-2 min-[90rem]:grid-cols-4' : 'grid-cols-3'
          )}>
          {figures.map(({ sign, label, value }) => (
            <div key={label} className={compact ? compactHeroFigureClasses : heroFigureClasses}>
              <span
                className={cn(
                  'text-hero-muted',
                  compact ? 'text-[11px] font-bold' : 'text-xs font-semibold'
                )}>
                {four && sign ? `${sign} ${label}` : label}
              </span>
              <span
                className={cn(
                  'num font-extrabold whitespace-nowrap',
                  compact ? 'text-[13px]' : 'text-lg'
                )}>
                {value}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div
          role="group"
          aria-label="How it is worked out"
          className="relative mt-auto grid grid-cols-[minmax(0,1fr)_14px_minmax(0,1fr)_14px_minmax(0,1fr)] items-stretch gap-1.5 md:grid-cols-[minmax(0,1fr)_20px_minmax(0,1fr)_20px_minmax(0,1fr)] md:gap-2">
          {figures.map(({ sign, label, value }) => (
            <div key={label} className="contents">
              {sign ? (
                <span aria-hidden="true" className={heroOpClasses}>
                  {sign}
                </span>
              ) : null}
              <div className={heroFigureClasses}>
                <span className="text-xs font-semibold text-hero-muted">{label}</span>
                <p className="num text-base font-extrabold [overflow-wrap:anywhere] md:text-lg">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </HeroTile>
  );
};
