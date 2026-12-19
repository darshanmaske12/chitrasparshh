export function normalizePhone(value) {
  return String(value || '').replace(/[^\d+]/g, '');
}

export function isValidPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  // Supports Indian 10-digit mobile numbers or international 10-15 digits
  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits);
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^91[6-9]\d{9}$/.test(digits);
  }
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidEmail(value) {
  const trimmed = String(value || '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidFutureOrTodayDate(value) {
  if (!value) return false;
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date(`${getTodayISO()}T00:00:00`);
  return parsed >= today;
}

export function validateBookingForm(values) {
  const errors = {};

  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!values.phone || !isValidPhone(values.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number (or include country code).';
  }

  if (!values.email || !isValidEmail(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.service || values.service.trim() === '') {
    errors.service = 'Please select a photography service.';
  }

  if (!values.eventDate) {
    errors.eventDate = 'Please select your event or shoot date.';
  } else if (!isValidFutureOrTodayDate(values.eventDate)) {
    errors.eventDate = 'Event date cannot be in the past.';
  }

  if (!values.location || values.location.trim().length < 2) {
    errors.location = 'Please provide the event city or venue location.';
  }

  if (values.guests !== '' && values.guests !== null && values.guests !== undefined) {
    const num = Number(values.guests);
    if (!Number.isFinite(num) || num < 1 || num > 10000) {
      errors.guests = 'Enter a valid guest count between 1 and 10,000.';
    }
  }

  if (!values.budget || values.budget.trim() === '') {
    errors.budget = 'Please choose an approximate budget range.';
  }

  if (values.requirements && values.requirements.length > 2000) {
    errors.requirements = 'Additional requirements should be under 2,000 characters.';
  }

  return errors;
}

export function validateContactForm(values) {
  const errors = {};

  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }

  if (!values.email || !isValidEmail(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (values.phone && !isValidPhone(values.phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!values.message || values.message.trim().length < 10) {
    errors.message = 'Please share a brief message (at least 10 characters).';
  }

  return errors;
}
