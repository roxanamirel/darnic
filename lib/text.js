export const stripDiacritics = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "");
