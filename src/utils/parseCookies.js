export default function parseCookies(cookieString = "") {
  return cookieString
    .split(";")
    .map(v => v.split("="))
    .reduce((acc, [key, val]) => {
      acc[key.trim()] = decodeURIComponent(val);
      return acc;
    }, {});
};