/*
  Saves commonplace book sign-ups to a Google Sheet (free).

  Setup, about 5 minutes:
  1. Create a Google Sheet. In row 1 type: Time | Email | What piqued your interest | About them | Wants updates | Page
  2. In the Sheet: Extensions → Apps Script. Delete what's there and paste this whole file. Save.
  3. Deploy → New deployment → type "Web app".
       Execute as: Me
       Who has access: Anyone
     Click Deploy and approve the permissions.
  4. Copy the web app URL (ends in /exec) and paste it into config.js as COMMONPLACE_FORM_ENDPOINT.

  Sending updates: when you're ready to email people, filter the sheet for "Wants updates = yes"
  and import those emails into a free newsletter tool (e.g. Buttondown or Kit). The tool adds the
  unsubscribe link and handles opt-outs for you.

  This file is only for copying into Apps Script. It doesn't run on the website.
*/

function doPost(e) {
  var p = e.parameter;
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  sheet.appendRow([
    new Date(),
    clean(p.email),
    clean(p.interest),
    clean(p.about),
    p.updates === "yes" ? "yes" : "no",
    clean(p.page)
  ]);
  return ContentService.createTextOutput("ok");
}

// Stops a sign-up from being read as a spreadsheet formula.
function clean(value) {
  value = String(value || "").slice(0, 1000);
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}
