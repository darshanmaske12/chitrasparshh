/**
 * Build a WhatsApp click-to-chat URL with pre-filled inquiry details.
 * Note: Opening WhatsApp does NOT save an inquiry in the studio database.
 */
export function buildWhatsAppUrl(rawNumber, message) {
  const digits = String(rawNumber || '918698793720').replace(/\D/g, '');
  const number = digits.length === 10 ? `91${digits}` : digits || '918698793720';
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function formatBookingWhatsAppMessage(details = {}) {
  const lines = [
    'Namaste चित्रस्पर्श (Chitrasparsh) Team,',
    'I would like to inquire about booking a photography session.',
    '',
  ];

  if (details.name) lines.push(`Name: ${details.name}`);
  if (details.phone) lines.push(`Phone: ${details.phone}`);
  if (details.email) lines.push(`Email: ${details.email}`);
  if (details.service) lines.push(`Service: ${details.service}`);
  if (details.packageName) lines.push(`Package: ${details.packageName}`);
  if (details.eventDate) lines.push(`Event Date: ${details.eventDate}`);
  if (details.location) lines.push(`Location: ${details.location}`);
  if (details.guests) lines.push(`Guests: ${details.guests}`);
  if (details.budget) lines.push(`Budget: ${details.budget}`);
  if (details.requirements) lines.push(`Notes: ${details.requirements}`);
  if (details.referenceId) lines.push(`Reference ID: ${details.referenceId}`);

  lines.push('');
  lines.push('Looking forward to hearing from Ajay Sakhare.');
  return lines.join('\n');
}

export function formatQuickWhatsAppMessage(context = 'General Inquiry') {
  return [
    'Namaste चित्रस्पर्श (Chitrasparsh) Studio,',
    `I am reaching out regarding: ${context}.`,
    'Please share availability and details.',
  ].join('\n');
}
