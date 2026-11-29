import { useLayoutEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { BrandMark, PageLink } from '~/components/ui';
import { ROUTES } from '~/constants';
import { cn } from '~/lib/cn';
import { PolicySection } from './components';
import { wrapClasses } from '../Landing/components/landingClasses';

const ISSUES_URL = 'https://github.com/Craig-97/Money-Manager/issues';

const textLinkClasses = 'font-bold text-accent-text underline-offset-2 hover:underline';

/* What Money Manager keeps about you, why, and what you can do about it */
export const Privacy = () => {
  // Opened from the bottom of the landing page, so start at the top rather than where that was
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-dvh">
      <header className={cn(wrapClasses, 'flex items-center justify-between gap-4 pt-3 md:py-6')}>
        <PageLink
          page="landing"
          to={ROUTES.home}
          className="inline-flex h-11 items-center gap-[9px] text-text no-underline md:gap-2.5">
          <BrandMark className="md:size-[34px]" />
          <span className="text-base font-extrabold tracking-[-0.02em] md:text-[17px]">
            Money Manager
          </span>
        </PageLink>
        <PageLink
          page="landing"
          to={ROUTES.home}
          className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-muted no-underline transition-colors hover:bg-hover hover:text-text">
          <ChevronLeft size={18} strokeWidth={2.25} aria-hidden="true" />
          Back to home
        </PageLink>
      </header>

      <main className={cn(wrapClasses, 'pt-8 pb-16 md:pt-10 md:pb-24')}>
        <article className="mx-auto flex max-w-[720px] flex-col gap-7 md:gap-8">
          <div>
            <h1 className="text-[32px] leading-[1.05] font-extrabold tracking-[-0.045em] md:text-[44px]">
              Privacy
            </h1>
            <p className="mt-3 text-sm font-semibold text-muted">Updated 28 November 2026</p>
            <p className="mt-5 text-base leading-[1.7] font-medium text-muted md:text-[17px]">
              Money Manager is a personal project, built and run by Craig. This page explains what
              it keeps about you, why, who else is involved and what you can do about it. In short:
              it only keeps what you type in, uses it only to run the app, and never sells or shares
              it.
            </p>
          </div>

          <PolicySection title="What's kept">
            <ul>
              <li>
                <strong>Your account:</strong> your name, email address and password. The password
                is stored as a one-way hash, so nobody can read it, including Craig.
              </li>
              <li>
                <strong>Your budget:</strong> what you add to the app, such as your pay and paydays,
                accounts and balances, regular and one-off payments, debts and their interest,
                notes, reminder settings and payment history.
              </li>
              <li>
                <strong>Your preferences:</strong> your theme, accent colour and whether you've seen
                the tour.
              </li>
            </ul>
            <p>
              Money Manager never connects to your bank and never asks for your bank login.
              Everything in it is what you've typed.
            </p>
          </PolicySection>

          <PolicySection title="Why it's kept">
            <p>
              To run the app for you: to show your budget, work out what's left and remind you about
              what's coming up. That's the legal basis too, as it's needed to give you the service
              you signed up for. There are no ads, no analytics and no tracking.
            </p>
          </PolicySection>

          <PolicySection title="Who else is involved">
            <ul>
              <li>
                <strong>Netlify</strong> hosts the website.
              </li>
              <li>
                <strong>Render</strong> runs the server that saves and loads your data, which is
                held in a MongoDB database.
              </li>
              <li>
                <strong>An email provider</strong> sends password reset emails to your address.
              </li>
              <li>
                <strong>Google:</strong> when a payment or account shows a company's logo, your
                browser loads it from Google's logo service, which sees the company's web address
                and your IP address.
              </li>
              <li>
                <strong>GOV.UK:</strong> bank holiday dates are loaded from gov.uk, which sees your
                IP address and nothing else.
              </li>
            </ul>
            <p>
              If you turn on the calendar feed, your calendar app loads your payments and paydays
              from a private address only you have. Amounts are left out unless you choose to
              include them, and you can turn it off or reset the address at any time.
            </p>
          </PolicySection>

          <PolicySection title="Cookies and your browser">
            <p>
              One cookie keeps you signed in on each device for up to 30 days. Only a hash of it is
              saved on the server, and signing out, or signing out everywhere, ends it. Your browser
              also remembers that you were signed in and keeps a copy of the bank holidays. These
              are all needed for the app to work, so there's nothing to accept.
            </p>
          </PolicySection>

          <PolicySection title="Keeping it safe">
            <p>
              Sign-ins and password resets are limited to stop guessing. To keep accounts secure,
              the server logs sign-ins, failed sign-ins, password changes and deleted accounts with
              your user ID and IP address. It never logs passwords, sign-in tokens or cookies, and
              Render keeps these logs for a limited time.
            </p>
          </PolicySection>

          <PolicySection title="How long it's kept">
            <p>
              For as long as you have an account. When you delete your account in{' '}
              <strong>Profile</strong>, your account and everything in your budget, including your
              payments, accounts, debts, notes and history, are deleted straight away.
            </p>
          </PolicySection>

          <PolicySection title="Your rights">
            <p>
              You can ask to see what's kept about you, have it corrected or deleted, or object to
              how it's used. Most of it you can see, change and delete in the app yourself. If
              you're unhappy with how your data is handled, you can complain to the{' '}
              <a
                className={textLinkClasses}
                href="https://ico.org.uk/make-a-complaint/"
                target="_blank"
                rel="noreferrer">
                Information Commissioner's Office
              </a>
              .
            </p>
          </PolicySection>

          <PolicySection title="Get in touch">
            <p>
              Questions about your data go to{' '}
              <a className={textLinkClasses} href={ISSUES_URL} target="_blank" rel="noreferrer">
                GitHub Issues
              </a>
              . Issues are public, so don't put your email address or any financial details in one.
              Ask to be contacted and Craig will get back to you privately.
            </p>
            <p>If this page changes, the date at the top will change with it.</p>
          </PolicySection>
        </article>
      </main>
    </div>
  );
};
