/* =====================================================================
 *  Inkly website: LINKS CONFIG
 *  ---------------------------------------------------------------------
 *  This is the ONLY place you need to edit to set the site's links.
 *  Every external link on the page is read from here.
 * ===================================================================== */
window.PDFSTUDIO_CONFIG = {

  // Where the Windows EXE is downloaded from.
  // Recommended (free, no size problem for a ~167 MB file): GitHub Releases.
  //   1. Create a public GitHub repo, e.g. "inkly".
  //   2. Releases -> "Draft a new release" -> attach "Inkly.exe" (max 2 GB per file).
  //   3. Use the "latest" link so it always points to the newest version:
  //      https://github.com/<your-username>/inkly/releases/latest/download/Inkly.exe
  //      (The file name has no spaces, so the link stays exactly like this.)
  // While this is left as "#", Download buttons show a small "Soon" badge.
  DOWNLOAD_URL: "https://github.com/KillByt3/inkly/releases/latest/download/Inkly.exe",

  // Your Stripe Payment Link (Stripe Dashboard -> Payment Links -> Create link,
  // choose "Customers choose what to pay"). It looks like https://buy.stripe.com/...
  // Paste only the link. Never put Stripe secret or publishable keys here.
  // While this is the placeholder, Donate buttons show a small "Soon" badge.
  STRIPE_DONATE_URL: "PASTE_YOUR_STRIPE_PAYMENT_LINK_HERE",

  // Optional contact email shown in the footer. Leave as is to hide it.
  CONTACT_EMAIL: "you@example.com",

  // Shown next to the Download button.
  VERSION: "1.0",
  FILE_SIZE_MB: 167
};
