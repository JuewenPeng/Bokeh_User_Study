// Set SPREADSHEET_ID in Apps Script Project Settings → Script properties.
const SCENES = [1, 11, 12, 100, 105, 120, 131, 140, 143, 145, 147, 150, 153, 156,
  165, 168, 170, 171, 173, 174, 190, 191, 195, 199];
const BASELINES = ["AnyBokeh", "FlashReFocus", "Genfocus"];

function jsonResponse(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    const body = event.postData.contents;
    if (body.length > 10000) return jsonResponse({ok: false});
    const {id, language, trials} = JSON.parse(body);
    if (typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id) ||
        !["zh", "en"].includes(language) || !Array.isArray(trials) ||
        trials.length < 6 || trials.length > SCENES.length ||
        new Set(trials.map(t => t.scene)).size !== trials.length) {
      return jsonResponse({ok: false});
    }
    const counts = Object.fromEntries(BASELINES.map(method => [method, 0]));
    const now = new Date();
    const rows = trials.map(({scene, a, b, choice}, index) => {
      const baseline = a === "ours_k12" ? b : a;
      if (!SCENES.includes(scene) || !BASELINES.includes(baseline) ||
          (a !== "ours_k12" && b !== "ours_k12") || !["A", "B", "tie"].includes(choice)) {
        throw new Error("Invalid trial");
      }
      counts[baseline]++;
      return [id, now, language, index + 1, scene, a, b, choice, choice === "tie" ? "tie" : choice === "A" ? a : b, baseline];
    });
    if (BASELINES.some(method => counts[method] > SCENES.length / BASELINES.length)) {
      return jsonResponse({ok: false});
    }

    lock.waitLock(10000);
    const sheetId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
    const spreadsheet = SpreadsheetApp.openById(sheetId);
    const sheet = spreadsheet.getSheetByName("Responses") || spreadsheet.insertSheet("Responses");
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["response_id", "submitted_at", "language", "trial", "scene", "method_a",
        "method_b", "choice", "preferred_method", "baseline"]);
    }
    const last = sheet.getLastRow();
    if (last > 1 && sheet.getRange(2, 1, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext()) {
      return jsonResponse({ok: true});
    }
    sheet.getRange(last + 1, 1, rows.length, rows[0].length).setValues(rows);
    SpreadsheetApp.flush();
    return jsonResponse({ok: true});
  } catch (error) {
    console.error(error);
    return jsonResponse({ok: false});
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
