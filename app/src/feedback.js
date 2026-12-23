export const feedbackPhoneCharactersError = 'Вводи только цифры.';
export const feedbackPhoneLengthError = 'Введи 10 цифр после +7.';
// Возвращает первую ошибку в имени для формы обратной связи.
export function getFeedbackNameError(value) {
  const name = value.trim();
  if (name === '') {
    return 'Введи имя.';
  } else if ([...name].length > 100) {
    return 'Имя должно быть не длиннее 100 символов.';
  } else if (!/^[\p{L} -]+$/u.test(name) || !/\p{L}/u.test(name)) {
    return 'Введи имя буквами. Можно использовать пробел и дефис.';
  }
  return '';
}

// Возвращает ошибку в заполненном адресе электронной почты.
export function getFeedbackEmailError(value) {
  const email = value.trim();
  const [mailbox, domain, extra] = email.split('@');
  const mailboxPattern = /^[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+)*$/i;
  const domainPattern = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;
  if (email === '') {
    return '';
  } else if (!domain || extra !== undefined || !mailboxPattern.test(mailbox) || !domainPattern.test(domain)) {
    return 'Введи E-mail латиницей, без пробелов, например test@example.invalid.';
  }
  return '';
}

// Форматирует введённые цифры по мере заполнения поля.
export function formatFeedbackPhone(digits) {
  if (digits === '') return '';

  const areaCode = digits.slice(0, 3);
  const firstGroup = digits.slice(3, 6);
  const secondGroup = digits.slice(6, 8);
  const lastGroup = digits.slice(8, 10);
  return '+7 (' + areaCode
    + (firstGroup ? ') ' + firstGroup : '')
    + (secondGroup ? '-' + secondGroup : '')
    + (lastGroup ? '-' + lastGroup : '');
}

// Читает цифры из поля и распознаёт только разделители, добавленные маской.
export function readFeedbackPhoneDigits(value) {
  if (!/[^0-9]/.test(value)) return value;
  const digits = value.slice(4).replace(/[^0-9]/g, '');
  return value === formatFeedbackPhone(digits) ? digits : null;
}

// Возвращает ошибку в номере телефона.
export function getFeedbackPhoneError(value) {
  const digits = readFeedbackPhoneDigits(value);
  if (digits === '') {
    return 'Введи номер телефона.';
  } else if (digits === null) {
    return feedbackPhoneCharactersError;
  } else if (digits.length !== 10) {
    return feedbackPhoneLengthError;
  } else if (!/^[067]/.test(digits)) {
    return 'Введи номер Казахстана. Первая цифра после +7 должна быть 0, 6 или 7.';
  }
  return '';
}

// Проверяет длину сообщения вместе с пробелами и переносами строк.
export function getFeedbackMessageError(value) {
  return [...value].length > 300 ? 'Сообщение должно быть не длиннее 300 символов.' : '';
}
