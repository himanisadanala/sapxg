/*
 * Google Apps Script — Career Form Handler
 * 
 * INSTRUCTIONS:
 * 1. Open your Google Sheet for Careers
 * 2. Go to Extensions → Apps Script
 * 3. Delete all existing code and paste this entire file
 * 4. Save, then Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Deploy the updated version of the web app.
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
    
    // Format timestamp in Indian Standard Time (IST / GMT+05:30)
    var formattedTimestamp = Utilities.formatDate(new Date(), "GMT+05:30", "dd/MM/yyyy HH:mm:ss");
    
    sheet.appendRow([
      data.training_code || '',                  // A: Training Code
      formattedTimestamp,                        // B: Timestamp
      data.name || '',                            // C: Name
      data.email || '',                           // D: Email
      data.phone || '',                           // E: Contact Number
      data.education || '',                       // F: Education Background (Degree)
      data.current_role || '',                    // G: Current Role
      data.technology_experience_years || '',     // H: Current Technology Years of Experience
      data.work_location || '',                   // I: Current Work Location
      data.training_preference || '',             // J: Training Preference
      data.already_working || '',                 // K: Already working
      data.brief || '',                           // L: Brief on why you want to take this training
      'New',                                      // M: Status
      ''                                          // N: Remarks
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
