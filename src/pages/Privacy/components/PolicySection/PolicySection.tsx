import { ReactNode } from 'react';

interface PolicySectionProps {
  title: string;
  children: ReactNode;
}

/* One heading of the privacy policy and what it says */
export const PolicySection = ({ title, children }: PolicySectionProps) => (
  <section className="flex flex-col gap-3 border-t border-border pt-7 md:pt-8">
    <h2 className="text-[20px] font-extrabold tracking-[-0.03em] md:text-[22px]">{title}</h2>
    <div className="flex flex-col gap-3 text-[15px] leading-[1.7] font-medium text-muted md:text-base [&_li]:pl-1 [&_strong]:font-bold [&_strong]:text-text [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
      {children}
    </div>
  </section>
);
