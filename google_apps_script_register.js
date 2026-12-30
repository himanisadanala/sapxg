function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Missing form submission data.");
    }

    var data = JSON.parse(e.postData.contents);
    var codeSpreadsheet = SpreadsheetApp.openById("1zD9AOsBOTHR_Ew07dePEJQvgHrl8RNDBs1JM47SotAY");
    var codeSheet = codeSpreadsheet.getSheetByName("TrainingCodes");
    if (!codeSheet) {
      throw new Error('The "TrainingCodes" sheet is missing.');
    }

    var submittedCode = String(data.training_code || "").trim();
    var trainingCode = getTrainingCodes_(codeSheet).find(function(code) {
      return code.toLowerCase() === submittedCode.toLowerCase();
    });
    if (!trainingCode) {
      throw new Error("Please select an active training code.");
    }

    var spreadsheet = SpreadsheetApp.openById("1PXddexlxDv5iIVWX0AB2KFpHatWHDEHPSM_F4ssYDvs");
    var sheet = spreadsheet.getSheetByName("SHEET1");
    if (!sheet) {
      throw new Error('The "SHEET1" sheet is missing.');
    }

    var timestamp = Utilities.formatDate(
      new Date(),
      "GMT+05:30",
      "dd/MM/yyyy HH:mm:ss"
    );

    var trainingTopics = trainingCode.toUpperCase();
    var row = [
      data.name || "",
      data.email || "",
      data.phone || "",
      trainingCode,
      data.brief || "",
      "",
      timestamp,
      trainingTopics.indexOf("SAC") !== -1 ? "X" : "",
      trainingTopics.indexOf("DATASPHERE") !== -1 ? "X" : "",
      trainingTopics.indexOf("BI/BW") !== -1 ? "X" : "",
      trainingTopics.indexOf("HANA") !== -1 ? "X" : ""
    ];
    var existingColumnCount = sheet.getLastColumn();
    if (existingColumnCount < 7) {
      throw new Error("The SHEET1 sheet must have its existing columns through TimeStamp.");
    }
    sheet.appendRow(row.slice(0, existingColumnCount));
    Logger.log("Saved standard registration to SHEET1 row " + sheet.getLastRow());

    return ContentService
      .createTextOutput(JSON.stringify({
        status: "success",
        message: "Data saved successfully"
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    Logger.log("Standard registration failed: " + (error.stack || error));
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
          codes: getDemoCodes_(codeSheet)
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
      message: "TrainingREG endpoint is active"
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getTrainingCodes_(sheet) {
  var codes = [
    "BDCS_LO_2610 - SAP Business Data Cloud Core Skills (BDC) - Online",
    "BWDC_LO_2610 - SAP BW Modernization and SAP Business Data Cloud (BW Data Cloud)- Online",
    "DTSP_CO_2610 - SAP Datasphere Core Skills (Datasphere) - Corporate",
    "SACB_LO_2610 - SAP Analytics Cloud BI Core Skills (Analytics / BI) - Online",
    "SACP_CO_2610 - SAP Analytics Cloud Planning Core Skills (SAC Planning / Analytics) - Corporate",
    "HANA_LO_2610 - SAP HANA (HANA) - Online",
    "HOCS_LO_2610 - SAP HANA Cloud (HANA Cloud) - Online",
    "SACP-OP-B1 - SAP Analytics Cloud Planning Hands-on (SAC Planning / Analytics) - On premises",
    "SDSP-OP-B1 - SAP Datasphere Hands-on (Datasphere) - On premises",
    "SAPA-LO-2612",
    "SAPA-LO-2612- SAP Awareness Session - Online"
  ];
  codes = codes.concat(getDemoCodes_(sheet));

  return codes.filter(function(code, index) {
    return codes.indexOf(code) === index;
  });
}

function getDemoCodes_(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }

  return sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues()
    .map(function(row) {
      return String(row[0] || "").trim();
    })
    .filter(function(code) {
      return code;
    });
}
 