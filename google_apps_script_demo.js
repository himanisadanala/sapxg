function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Missing form submission data.");
    }

    var data = JSON.parse(e.postData.contents);
    var spreadsheet = SpreadsheetApp.openById("1zD9AOsBOTHR_Ew07dePEJQvgHrl8RNDBs1JM47SotAY");
    var codeSheet = spreadsheet.getSheetByName("TrainingCodes");
    if (!codeSheet) {
      throw new Error('The "TrainingCodes" sheet is missing.');
    }

    var submittedCode = String(data.training_code || "").trim();
    var trainingCode = getActiveTrainingCodes_(codeSheet).find(function(code) {
      return code.toLowerCase() === submittedCode.toLowerCase();
    });
    if (!trainingCode) {
      throw new Error("Please select an active training code.");
    }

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
      trainingCode,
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
  var parameters = e && e.parameter ? e.parameter : {};
  if (parameters.action === "listTrainingCodes") {
    var callbackName = "sapxgTrainingCodesCallback";
    if (parameters.callback !== callbackName) {
      return ContentService
        .createTextOutput(JSON.stringify({
          status: "error",
          message: "Invalid callback."
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    try {
      var spreadsheet = SpreadsheetApp.openById("1zD9AOsBOTHR_Ew07dePEJQvgHrl8RNDBs1JM47SotAY");
      var codeSheet = spreadsheet.getSheetByName("TrainingCodes");
      if (!codeSheet) {
        throw new Error('The "TrainingCodes" sheet is missing.');
      }

      return ContentService
        .createTextOutput(callbackName + "(" + JSON.stringify({
          status: "success",
          codes: getActiveTrainingCodes_(codeSheet)
        }) + ");")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    } catch (error) {
      return ContentService
        .createTextOutput(callbackName + "(" + JSON.stringify({
          status: "error",
          message: error.message || String(error)
        }) + ");")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
  }

  return ContentService
    .createTextOutput(JSON.stringify({
      status: "ok",
      message: "TraineesContactForm endpoint is active"
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getActiveTrainingCodes_(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }

  return sheet.getRange(2, 1, lastRow - 1, 2).getDisplayValues()
    .filter(function(row) {
      var active = String(row[1] || "").trim().toLowerCase();
      return String(row[0] || "").trim() && (active === "yes" || active === "true");
    })
    .map(function(row) {
      return String(row[0]).trim();
    });
}
