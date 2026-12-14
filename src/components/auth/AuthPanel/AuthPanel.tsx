import { ReactNode } from 'react';
import { cn } from '~/lib/cn';
import { authRiseClasses } from '../authClasses';

interface AuthPanelProps {
  title: string;
  lead: string;
  // Shown under the lead, e.g. the steps of the journey
  children?: ReactNode;
}

/*
 * The brand panel's heading, pinned to the bottom of the panel, and anything under it. The heading
 * and lead rise in on load; give what's under it authRiseClasses and a panelItemDelay to follow.
 */
export const AuthPanel = ({ title, lead, children }: AuthPanelProps) => (
  <>
    <div className="relative mt-auto max-w-[520px]">
      <h2
        className={cn(
          authRiseClasses,
          'text-5xl leading-[1.05] font-extrabold tracking-[-0.045em]'
        )}>
        {title}
      </h2>
      <p
        className={cn(
          authRiseClasses,
          'mt-4 text-[17px] leading-[1.55] font-medium text-hero-muted'
        )}
        style={{ animationDelay: '80ms' }}>
        {lead}
      </p>
    </div>
    {children}
  </>
);
