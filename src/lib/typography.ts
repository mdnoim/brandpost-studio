/** Real quotation marks and apostrophes, for display only. The user's own text is never changed. */
export const curly = (s: string) =>
  s
    .replace(/(^|[\s([])'(?=\S)/g, "$1\u2018")
    .replace(/'/g, "\u2019")
    .replace(/(^|[\s([])"(?=\S)/g, "$1\u201C")
    .replace(/"/g, "\u201D");
