/*
 * Google Apps Script — Training Registration Handler
 *
 * Deploy this handler to the web app URL used by script.js.
 */

function doPost(e) {
  try {
    var spreadsheet = SpreadsheetApp.openById("1PXddexlxDv5iIVWX0AB2KFpHatWHDEHPSM_F4ssYDvs");
    var sheet = spreadsheet.getSheetById(0);
    if (!sheet) {
      throw new Error("The worksheet with ID 0 is missing from the TrainingREG spreadsheet.");
    }

    var data;
    if (e && e.parameter && e.parameter.name) {
      data = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else {
      throw new Error("Missing training registration data.");
    }

    var trainingTopics = String(data.training_code || "").toUpperCase();
    var timestamp = Utilities.formatDate(
      new Date(),
      "GMT+05:30",
      "dd/MM/yyyy HH:mm:ss"
    );
    var row = [
      data.name || "",
      data.email || "",
      data.phone || "",
      data.training_code || "",
      data.brief || "",
      data.link || "",
      timestamp,
      trainingTopics.indexOf("SAC") !== -1 ? "X" : "",
      trainingTopics.indexOf("DATASPHERE") !== -1 ? "X" : "",
      trainingTopics.indexOf("BI/BW") !== -1 ? "X" : "",
      trainingTopics.indexOf("HANA") !== -1 ? "X" : ""
    ];

    var existingColumnCount = sheet.getLastColumn();
    if (existingColumnCount < 7) {
      throw new Error("The worksheet must have its existing columns through TimeStamp.");
    }
    sheet.appendRow(row.slice(0, existingColumnCount));
    sheet.autoResizeColumn(7);
    SpreadsheetApp.flush();

    return ContentService
      .createTextOutput(JSON.stringify({
        status: "success",
        message: "Training registration saved."
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        status: "error",
        message: error.message || String(error)
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    var spreadsheet = SpreadsheetApp.openById("1PXddexlxDv5iIVWX0AB2KFpHatWHDEHPSM_F4ssYDvs");
    var sheet = spreadsheet.getSheetById(0);
    if (!sheet) {
      throw new Error("The worksheet with ID 0 is missing.");
    }

    return ContentService
      .createTextOutput(JSON.stringify({
        status: "ok",
        message: "Training registration endpoint can access the target worksheet.",
        worksheetId: sheet.getSheetId(),
        existingColumns: sheet.getLastColumn()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        status: "error",
        message: error.message || String(error)
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
