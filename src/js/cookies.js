/**
 * Creates a cookie
 * @param {string} name
 * @param {string} value
 * @param {number} days before expiry (optional)
 */
function jfSetCookie(name, value, days) {
  var expires;
  if (days) {
    var date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    expires = ";expires=" + date.toUTCString();
  }
  else {
    expires = "";
  }
  // Sets the cookie site-wide with path=/
  document.cookie = name + "=" + encodeURIComponent(value) + expires + ";path=/";
}

/**
 * Reads and returns the value of a cookie
 * @param {string} cookiename
 */
function jfGetCookie(cookiename) {
  var prefix = cookiename + "=";
  var cookie = document.cookie.split("; ").find(function (item) {
    return item.indexOf(prefix) === 0;
  });
  if (!cookie) return "";

  var value = cookie.substring(prefix.length);
  try {
    return decodeURIComponent(value);
  } catch (e) {
    return value; // Set by another script, and not encoded
  }
}

/**
 * Destroys a cookie
 */
function jfDestroyCookie(name) {
  document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
}
