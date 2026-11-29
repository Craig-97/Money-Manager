import { GitHubIcon } from '~/components/icons';
import { BrandMark, PageLink } from '~/components/ui';
import { ROUTES } from '~/constants';
import { cn } from '~/lib/cn';
import { wrapClasses } from '../../landingClasses';

const GITHUB_URL = 'https://github.com/Craig-97';

// Questions and problems go to the repo's issues
const ISSUES_URL = 'https://github.com/Craig-97/Money-Manager/issues';

const headingClasses = 'text-xs font-bold tracking-[0.08em] text-text uppercase';

const linkClasses =
  'inline-flex min-h-9 items-center text-sm font-semibold text-muted no-underline transition-colors hover:text-text md:text-[15px]';

export const LandingFooter = () => (
  <footer className="border-t border-border bg-surface">
    <div className={cn(wrapClasses, 'pt-10 pb-8 md:pt-14 md:pb-10')}>
      <div className="flex flex-col gap-9 md:flex-row md:justify-between md:gap-16">
        <div className="max-w-[360px]">
          <a
            href="#top"
            className="inline-flex h-11 items-center gap-[9px] text-text no-underline md:gap-2.5">
            <BrandMark className="md:size-[34px]" />
            <span className="text-base font-extrabold tracking-[-0.02em] md:text-[17px]">
              Money Manager
            </span>
          </a>
          <p className="mt-3 text-sm leading-[1.6] font-medium text-muted md:text-[15px]">
            Tracks your balance, bills, savings and debts from one payday to the next.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-3 md:gap-x-20">
          <div>
            <h2 className={headingClasses}>Product</h2>
            <ul className="mt-3 flex flex-col">
              <li>
                <a className={linkClasses} href="#how">
                  How it works
                </a>
              </li>
              <li>
                <a className={linkClasses} href="#features">
                  Features
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className={headingClasses}>Account</h2>
            <ul className="mt-3 flex flex-col">
              <li>
                <PageLink page="signIn" to={ROUTES.signIn} className={linkClasses}>
                  Sign in
                </PageLink>
              </li>
              <li>
                <PageLink page="register" to={ROUTES.register} className={linkClasses}>
                  Create account
                </PageLink>
              </li>
            </ul>
          </div>
          <div>
            <h2 className={headingClasses}>Contact</h2>
            <ul className="mt-3 flex flex-col">
              <li>
                <a className={linkClasses} href={ISSUES_URL} target="_blank" rel="noreferrer">
                  Get in touch
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 text-[13px] font-semibold text-muted md:mt-14 md:flex-row md:items-center md:justify-between md:text-sm">
        <div className="flex items-center gap-5">
          <p>© {new Date().getFullYear()} Money Manager</p>
          <PageLink
            page="privacy"
            to={ROUTES.privacy}
            className="inline-flex h-11 items-center no-underline transition-colors hover:text-text">
            Privacy
          </PageLink>
        </div>
        <div className="flex items-center gap-3">
          <p>
            Designed and built by <span className="font-bold text-text">Craig</span>
          </p>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Craig on GitHub"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text transition-colors hover:bg-hover">
            <GitHubIcon size={20} />
          </a>
        </div>
      </div>
    </div>
  </footer>
);
