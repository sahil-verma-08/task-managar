export function getCookie(req, name) {
  return req.signedCookies?.[name] || req.cookies?.[name];
}
