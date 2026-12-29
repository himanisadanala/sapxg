/*
 * Google Apps Script — Career Form Handler
 * 
 * INSTRUCTIONS:
 * 1. Open the Google Sheet that receives training registrations
 * 2. Go to Extensions → Apps Script
 * 3. Replace the existing handler code with this entire file
 * 4. Save, then Deploy → Manage deployments → Edit the existing web app
 *    → select New version → Deploy (keep its URL so script.js stays connected)
 * 5. If there is no existing deployment, create a Web app deployment and
 *    update GOOGLE_SHEET_CAREER_URL in script.js with its URL.
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Handle both FormData (e.parameter) and JSON (e.postData.contents)
    var data;
    if (e.parameter && e.parameter.name) {
      data = e.parameter;
    } else {
      data = JSON.parse(e.postData.contents);
    }
    
    var timestamp = Utilities.formatDate(new Date(), "GMT+05:30", "dd/MM/yyyy HH:mm:ss");

    sheet.appendRow([
      data.name || '',         // A: Name
      data.email || '',        // B: Email
      data.phone || '',        // C: Contact Number
      data.training_code || '', // D: Training Code
      data.brief || '',        // E: Brief
      data.link || '',         // F: Link
      timestamp                // G: Timestamp
    ]);
    sheet.autoResizeColumn(7);
    SpreadsheetApp.flush();
    
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', message: 'Data saved successfully' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle GET requests (for testing the deployment)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'SAPXG training registration endpoint is active' }))
    .setMimeType(ContentService.MimeType.JSON);
}
