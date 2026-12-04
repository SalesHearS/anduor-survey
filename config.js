/* Public configuration for the ANDUOR survey app.
   The team access code is NEVER stored here. Surveyors type it once on the phone.
   Replace REPLACE_ME with the deployed Apps Script web app id (the /exec URL).
   app.js only sends data to https://script.google.com/macros/s/.../exec
   or to the local test double on 127.0.0.1 / localhost. */
window.ANDUOR_CONFIG = {
  appsScriptUrl: 'https://script.google.com/macros/s/REPLACE_ME/exec',
  photoMaxEdge: 1600,
  photoJpegQuality: 0.72,
  maxPhotos: 12,
  maxPhotoDataUrlChars: 520000,
  maxPayloadBytes: 7.5 * 1024 * 1024
};
