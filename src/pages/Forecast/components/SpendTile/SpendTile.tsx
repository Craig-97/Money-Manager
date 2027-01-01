import { ChipGroup, tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatMoney } from '~/lib/format';
import { Forecast } from '../../hooks';
import { SpendSums } from '../SpendSums';

// Up to £9,999,999
const MAX_DIGITS = 7;
const wholeNumber = new Intl.NumberFormat('en-GB');

// A thin line with a round thumb, easy to grab as the whole height drags it
const thumb = [
  '[&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full',
  '[&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-surface [&::-webkit-slider-thumb]:bg-accent',
  '[&::-webkit-slider-thumb]:shadow-[0_0_0_2px_var(--accent)]',
  '[&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px]',
  '[&::-moz-range-thumb]:border-surface [&::-moz-range-thumb]:bg-accent [&::-moz-range-thumb]:shadow-[0_0_0_2px_var(--accent)]'
].join(' ');
const sliderClasses = `h-11 w-full cursor-pointer appearance-none rounded-full bg-transparent bg-[length:100%_6px] bg-center bg-no-repeat ${thumb}`;

/* What the person expects to spend a month: typed, slid or picked, and what the year comes to */
export const SpendTile = ({ forecast, compact }: { forecast: Forecast; compact: boolean }) => {
  const { spend, spendMax, setSpend, choices, choice, usualNote } = forecast;

  const along = (spend / spendMax) * 100;

  return (
    <section aria-labelledby="spend-title" className={cn(tileClasses(compact), 'gap-4')}>
      <div className="px-1">
        <h2 id="spend-title" className={tileTitle(compact)}>
          Monthly spend
        </h2>
        <p className="mt-0.5 text-xs font-semibold text-muted">Recurring payments included</p>
      </div>

      <div className="flex flex-col gap-2 px-1">
        <div className="flex h-14 items-center gap-1.5 rounded-[18px] border border-border bg-surface-2 px-4 transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--accent-soft)]">
          <span aria-hidden="true" className="num text-2xl font-extrabold text-muted">
            £
          </span>
          <input
            aria-label="Monthly spend in pounds"
            aria-describedby="usual-spend"
            inputMode="numeric"
            autoComplete="off"
            value={wholeNumber.format(spend)}
            onChange={event =>
              setSpend(Number(event.target.value.replace(/[^0-9]/g, '').slice(0, MAX_DIGITS)) || 0)
            }
            className="w-full min-w-0 flex-1 border-0 bg-transparent p-0 num text-2xl font-extrabold tracking-[-0.03em] text-text outline-none"
          />
          <span className="text-[13px] font-semibold text-muted">/mo</span>
        </div>
        <p id="usual-spend" className="text-xs leading-normal font-medium text-muted">
          {usualNote}
        </p>
      </div>

      <div className="px-1">
        <input
          type="range"
          aria-label="Monthly spend slider"
          aria-valuetext={`${formatMoney(spend, { whole: true })} a month`}
          min={0}
          max={spendMax}
          step={10}
          value={spend}
          onChange={event => setSpend(Number(event.target.value))}
          style={{
            backgroundImage: `linear-gradient(to right, var(--accent) ${along}%, var(--track) ${along}%)`
          }}
          className={sliderClasses}
        />
        <div
          aria-hidden="true"
          className="flex justify-between num text-[11px] font-semibold text-muted">
          <span>£0</span>
          <span>{formatMoney(spendMax, { whole: true })}</span>
        </div>
      </div>

      <ChipGroup
        type="single"
        aria-label="Try an amount"
        value={choice ?? ''}
        onValueChange={value => value && setSpend(value)}
        options={choices.map(({ value, label, amount }) => ({
          value,
          label: `${label} ${formatMoney(amount, { whole: true })}`
        }))}
        className="px-1"
      />
      <SpendSums forecast={forecast} />
    </section>
  );
};
