/*
 * Google Apps Script — Career Form Handler
 * 
 * INSTRUCTIONS:
 * 1. Open the destination spreadsheet for training enquiries
 * 2. Go to Extensions → Apps Script
 * 3. Delete all existing code and paste this entire file
 * 4. Save, then Deploy → Manage deployments → Edit → New version → Deploy
 *    - Execute as: Me
 *    - Who has access: Anyone
 *    - Training enquiries append fields to columns A:O in form order.
 * 5. Keep the existing web app URL in script.js.
 */

function doPost(e) {
  try {
    var spreadsheet = SpreadsheetApp.openById('1zD9AOsBOTHR_Ew07dePEJQvgHrl8RNDBs1JM47SotAY');
    var sheet = spreadsheet.getSheetById(0);
    if (!sheet) {
      throw new Error('The destination worksheet (gid=0) was not found.');
    }
    
    // Handle both FormData (e.parameter) and JSON (e.postData.contents)
    var data;
    if (e.parameter && e.parameter.name) {
      data = e.parameter;
    } else {
      data = JSON.parse(e.postData.contents);
    }
    
    // Format timestamp in Indian Standard Time (IST / GMT+05:30)
    var formattedTimestamp = Utilities.formatDate(new Date(), "GMT+05:30", "dd/MM/yyyy HH:mm:ss");
    
    // Keep the sheet columns aligned with the training enquiry form.
    sheet.appendRow([
      data.training_code || '',       // A: Training Code
      formattedTimestamp,             // B: Timestamp
      data.name || '',                // C: Name
      data.email || '',               // D: Email
      data.phone || '',               // E: Contact Number
      data.degree || '',              // F: Educational Background
      data.current_role || '',        // G: Current Role
      data.current_technology || '',  // H: Current Technology
      data.years_experience || '',    // I: Years of Experience
      data.working_location || '',    // J: Current Working Location
      data.training_preference || '', // K: Training Preference
      data.already_working || '',     // L: Already Working
      data.brief || '',               // M: Training Reason
      data.status || '',              // N: Status
      data.remarks || ''              // O: Remarks
    ]);
    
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
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'SAPXG Career Form endpoint is active' }))
    .setMimeType(ContentService.MimeType.JSON);
}
