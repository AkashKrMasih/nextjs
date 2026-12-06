/** Gmail search query: messages from the customer since the ticket was opened. */
export function buildTicketCustomerEmailQuery(customerEmail: string, ticketCreatedAt: Date): string {
  const after = formatGmailAfterDate(ticketCreatedAt);
  const from = customerEmail.trim().toLowerCase();
  return `from:${from} after:${after}`;
}

function formatGmailAfterDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  return `${year}/${month}/${day}`;
}

export function normalizeEmailSubject(subject: string): string {
  return subject
    .replace(/^(re|fwd|fw):\s*/gi, '')
    .trim()
    .toLowerCase();
}

export function emailSubjectMatchesTicket(emailSubject: string, ticketSubject: string): boolean {
  const normalizedEmail = normalizeEmailSubject(emailSubject);
  const normalizedTicket = normalizeEmailSubject(ticketSubject);
  if (!normalizedEmail || !normalizedTicket) return false;
  return (
    normalizedEmail === normalizedTicket ||
    normalizedEmail.includes(normalizedTicket) ||
    normalizedTicket.includes(normalizedEmail)
  );
}