/*
 * Google Apps Script — CV Upload Registration Handler
 *
 * Deploy this handler to the web app URL used by career.html.
 */

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Missing registration data.");
    }

    var data = JSON.parse(e.postData.contents);
    var spreadsheet = SpreadsheetApp.openById("1PXddexlxDv5iIVWX0AB2KFpHatWHDEHPSM_F4ssYDvs");
    var sheet = spreadsheet.getSheetByName("TrainingREG");
    if (!sheet) {
      throw new Error('The "TrainingREG" sheet is missing.');
    }

    var cvLink = "";
    if (data.fileData && data.fileName) {
      var decoded = Utilities.base64Decode(data.fileData);
      var blob = Utilities.newBlob(decoded, data.fileType || "application/pdf", data.fileName);
      var folders = DriveApp.getFoldersByName("SAPXG_CVs");
      var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder("SAPXG_CVs");
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      cvLink = file.getUrl();
    }

    var technologies = String(data.technologies || "").toUpperCase();
    var timestamp = Utilities.formatDate(new Date(), "GMT+05:30", "dd/MM/yyyy HH:mm:ss");
    var row = [
      data.fullname || "",
      data.email || "",
      data.phone || "",
      data.totalexp || "",
      data.relevantexp || "",
      cvLink,
      timestamp,
      technologies.indexOf("SAC") !== -1 ? "X" : "",
      technologies.indexOf("DATASPHERE") !== -1 ? "X" : "",
      technologies.indexOf("BI/BW") !== -1 ? "X" : "",
      technologies.indexOf("HANA") !== -1 ? "X" : ""
    ];
    var existingColumnCount = sheet.getLastColumn();
    if (existingColumnCount < 7) {
      throw new Error("The TrainingREG sheet must have its existing columns through TimeStamp.");
    }
    sheet.appendRow(row.slice(0, existingColumnCount));
    sheet.autoResizeColumn(7);
    SpreadsheetApp.flush();

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", cvLink: cvLink }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok", message: "CV upload registration endpoint is active" }))
    .setMimeType(ContentService.MimeType.JSON);
}
