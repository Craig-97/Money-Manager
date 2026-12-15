// Shared classes for the sign in, register and password reset screens

// For an input's boxClassName: on mobile the text is 16px, which also stops iOS zooming in
export const authInputBoxClasses = 'max-md:pl-4 max-md:text-base';

// A link inside a sentence, e.g. "New here? Create an account"
export const authTextLinkClasses = 'font-bold text-accent-text underline hover:text-text';

// The follow-up link inside an error, e.g. "Reset your password"
export const authErrorLinkClasses = 'font-bold text-text underline';

// The brand panel's content rising in on load. The form beside it never moves.
export const authRiseClasses = 'animate-auth-rise';

// When the panel's nth card or journey row rises in, after its heading and lead
const PANEL_ITEMS_START_MS = 160;
const PANEL_ITEM_GAP_MS = 70;
export const panelItemDelay = (index: number) => PANEL_ITEMS_START_MS + index * PANEL_ITEM_GAP_MS;
