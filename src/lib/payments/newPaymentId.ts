const hex = (bytes: Uint8Array) =>
  Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');

/*
 * An id for a payment about to be added, as the database makes them: the time in seconds, then
 * random. Sent with it, so sending it again finds the one already saved.
 */
export const newPaymentId = () => {
  const seconds = Math.floor(Date.now() / 1000)
    .toString(16)
    .padStart(8, '0');
  return seconds + hex(crypto.getRandomValues(new Uint8Array(8)));
};
