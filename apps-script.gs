const SPREADSHEET_ID = "1zxzBANeGSYnvmKdbrKaAu0yRMYZGyRx1Ii-H3Pks3Pg";
const SHEET_NAME = "responses";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    const sheet = getResponseSheet_();
    sheet.appendRow([
      new Date(),
      payload.service || "",
      payload.gender || "",
      payload.age || "",
      payload.village || "",
      payload.visitorType || "",
      payload.ratings?.staffCare || "",
      payload.ratings?.waitingTime || "",
      payload.ratings?.explanation || "",
      payload.ratings?.guidance || "",
      payload.ratings?.equipmentReady || "",
      payload.averageScore || "",
      payload.healthFeeling || "",
      payload.selfCare || "",
      payload.nps || "",
      payload.impressive || "",
      payload.improvement || "",
      payload.source || ""
    ]);

    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  const sheet = getResponseSheet_();
  const values = sheet.getDataRange().getValues();
  const [headers, ...rows] = values;
  const data = rows.map((row) => headers.reduce((item, header, index) => {
    item[header] = row[index];
    return item;
  }, {}));

  return json_({ ok: true, data });
}

function getResponseSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "createdAt",
      "service",
      "gender",
      "age",
      "village",
      "visitorType",
      "staffCare",
      "waitingTime",
      "explanation",
      "guidance",
      "equipmentReady",
      "averageScore",
      "healthFeeling",
      "selfCare",
      "nps",
      "impressive",
      "improvement",
      "source"
    ]);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function json_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
