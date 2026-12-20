function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Missing form submission data.");
    }

    var data = JSON.parse(e.postData.contents);
    var spreadsheet = SpreadsheetApp.openById("1zD9AOsBOTHR_Ew07dePEJQvgHrl8RNDBs1JM47SotAY");
    var sheets = spreadsheet.getSheets().filter(function(candidate) {
      return candidate.getName() !== "TrainingCodes";
    });
    var sheet = sheets.length ? sheets[0] : null;

    if (!sheet) {
      throw new Error("The spreadsheet does not contain a worksheet.");
    }

    var timestamp = Utilities.formatDate(
      new Date(),
      "GMT+05:30",
      "dd/MM/yyyy HH:mm:ss"
    );

    sheet.appendRow([
      "",
      timestamp,
      data.name || "",
      data.email || "",
      data.phone || "",
      data.education || "",
      data.current_role || "",
      data.technology_experience_years || "",
      data.work_location || "",
      data.training_preference || "",
      data.already_working || "",
      data.brief || "",
      data.status || "New",
      data.remarks || ""
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({
        status: "success",
        message: "Data saved successfully"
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
  return ContentService
    .createTextOutput(JSON.stringify({
      status: "ok",
      message: "TraineesContactForm endpoint is active"
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
