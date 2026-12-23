const headingClasses =
  'px-2.5 pt-4 pb-1.5 text-xs font-extrabold tracking-[0.04em] text-muted uppercase md:px-5';

/* Above the one-offs in Upcoming that are due after payday; a row of its own in the desktop table */
export const AfterPaydayHeading = ({ inTable = false }: { inTable?: boolean }) =>
  inTable ? (
    <div role="row">
      <div role="cell">
        <h3 className={headingClasses}>After payday</h3>
      </div>
    </div>
  ) : (
    <h3 className={headingClasses}>After payday</h3>
  );
