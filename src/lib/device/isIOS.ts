/*
 * Whether the app is running on an iPhone or iPad. iPadOS reports itself as a Mac, so a Mac with a
 * touch screen counts as an iPad.
 */
export const isIOS = () => {
  if (typeof navigator === 'undefined') return false;
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return true;
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
};
