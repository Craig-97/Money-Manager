import { HeroTile } from '~/components/ui';
import { formatMoney, splitPence } from '~/lib/format';
import { Spending } from '../../../hooks';
import { CycleStepper } from '../../CycleStepper';
import { Compared } from '../Compared';

/* Mobile: the cycle's stepper, what was spent, and how that splits */
export const MobileHero = ({ spending }: { spending: Spending }) => {
  const { total, change, oneOff, recurring } = spending;
  const [whole, pence] = splitPence(total);
  const parts = [
    { label: 'One-off', amount: oneOff, colour: 'bg-hero-text' },
    { label: 'Recurring', amount: recurring, colour: 'bg-hero-text/40' }
  ];

  return (
    <HeroTile size="sm" aria-label="Spent">
      <CycleStepper spending={spending} hero />
      <div className="relative">
        <p className="num text-[40px] leading-none font-extrabold tracking-[-0.04em]">
          {whole}
          <span className="text-[0.5em] text-hero-muted">{pence}</span>
        </p>
        <p className="mt-2 text-[13px] font-semibold text-hero-muted empty:hidden">
          <Compared
            spending={spending}
            change={change}
            className="num font-extrabold text-hero-text"
          />
        </p>
      </div>
      <div className="relative flex flex-col gap-2">
        {total ? (
          <div aria-hidden="true" className="flex h-2 gap-1">
            {parts.map(({ label, amount, colour }) =>
              amount ? (
                <span
                  key={label}
                  style={{ flexGrow: amount }}
                  className={`min-w-2 rounded-full ${colour}`}
                />
              ) : null
            )}
          </div>
        ) : null}
        <p className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs font-semibold text-hero-muted">
          {parts.map(({ label, amount, colour }) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-1.5 rounded-full ${colour}`} />
              {label} <span className="num font-bold text-hero-text">{formatMoney(amount)}</span>
            </span>
          ))}
        </p>
      </div>
    </HeroTile>
  );
};
