import { ComponentType } from 'react';
import { PageName } from '~/app/routes/pageModules';
import { ROUTES } from '~/constants';
import { IconProps, ProfileIcon } from '../../../icons';
import { navItem, navSection } from '../../navItems';

export interface MoreLink {
  to: string;
  label: string;
  page: PageName;
  Icon: ComponentType<IconProps>;
}

// The pages that don't fit in the bar, then the profile, which the page header's avatar opens too
export const MORE_LINKS: MoreLink[] = [
  // Spending is an everyday page too, but the bar has no room for it, so it leads here
  ...[navItem('spending'), ...navSection('more')].map(({ to, label, page, Icon }) => ({
    to,
    label,
    page,
    Icon
  })),
  { to: ROUTES.profile, label: 'Profile', page: 'profile', Icon: ProfileIcon }
];
