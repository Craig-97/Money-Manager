/* Marks an account that doesn't count in free to spend, where there's no switch to say so */
export const KeptOutTag = () => (
  <span className="inline-flex h-[22px] items-center self-start rounded-full border border-border bg-surface-2 px-2 text-[11px] font-bold whitespace-nowrap text-muted">
    Kept out
  </span>
);
