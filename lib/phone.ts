/**
 * The number in the E.164 format (+33612345678), or null when it is neither a
 * French number of 10 digits nor an international one. A foreign number keeps
 * its own country code.
 *
 * The migration that fills reservations.phone_e164 applies the same rule.
 */
export function toE164(phone: string): string | null {
  const number = phone
    .replace(/[ .-]/g, "")
    .replace(/^00/, "+")
    // The "(0)" of "+44 (0)20" is not dialled from abroad.
    .replace(/^(\+\d+)\(0\)|[()]/g, "$1");
  // "+33 06" is a common way to write "+33 6".
  const french = /^(?:\+330?|0)([1-9]\d{8})$/.exec(number);
  if (french) return `+33${french[1]}`;
  if (number.startsWith("+33")) return null;
  return /^\+[1-9]\d{7,14}$/.test(number) ? number : null;
}
