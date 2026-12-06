// Lesson numbers as the book writes them, for all 32 lessons: ROMAN[19] = 'XIX', WORD[19] = 'Nineteen'.
const units = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const tens = ['', 'X', 'XX', 'XXX'];
export const ROMAN = Array.from({ length: 33 }, (_, n) => (n ? tens[Math.floor(n / 10)] + units[n % 10] : ''));

const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen',
  'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
export const WORD = Array.from({ length: 33 }, (_, n) => (n < 20 ? ones[n] : `${n < 30 ? 'Twenty' : 'Thirty'}${n % 10 ? `-${ones[n % 10].toLowerCase()}` : ''}`));
