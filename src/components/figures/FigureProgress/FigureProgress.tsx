/* How far along the purple card's figure is, 0 to 1, as a bar. The line beside it gives the amounts. */
export const FigureProgress = ({ share }: { share: number }) => (
  <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-hero-chip">
    <div
      className="h-full rounded-full bg-hero-text"
      style={{ width: `${Math.min(Math.max(share, 0), 1) * 100}%` }}
    />
  </div>
);
