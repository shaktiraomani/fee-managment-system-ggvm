
// --- GOOGLE APPS SCRIPT BACKEND (Code.gs) ---

/**
 * Serves the React App
 */
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('index')
      .setTitle('Gyan Ganga Vidhya Mandir Fee System')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * LOADS data from Sheets.
 * Returns default empty arrays if sheets don't exist yet.
 */
function loadDataFromSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const studentSheet = ss.getSheetByName('Students');
  const classSheet = ss.getSheetByName('Classes');
  const settingsSheet = ss.getSheetByName('Settings');

  let students = [];
  let classes = [];
  let settings = { schoolName: "Gyan Ganga Vidhya Mandir", logoUrl: null, upiId: null };

  // 1. Parse Students
  if (studentSheet) {
    const data = studentSheet.getDataRange().getValues();
    // Start loop from 1 to skip Header row
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      // Expected Columns: ID, AccountNo, Name, FatherName, ClassID, Session, BackBalance, Contact, AdmissionDate, Transactions(JSON), PaymentProofs(JSON)
      try {
        students.push({
          id: String(row[0]),
          accountNo: String(row[1]),
          name: String(row[2]),
          fatherName: String(row[3]),
          currentClassId: String(row[4]),
          session: String(row[5]),
          backBalance: Number(row[6]),
          contactNumber: String(row[7]),
          admissionDate: String(row[8]),
          transactions: row[9] ? JSON.parse(row[9]) : [],
          paymentProofs: row[10] ? JSON.parse(row[10]) : []
        });
      } catch (e) {
        Logger.log("Error parsing student row " + (i+1) + ": " + e);
      }
    }
  }

  // 2. Parse Classes
  if (classSheet) {
    const data = classSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      // Expected Columns: ClassID, ClassName, TuitionFee, AnnualCharge, PracticalCharge, AdmissionFee
      classes.push({
        classId: String(row[0]),
        className: String(row[1]),
        tuitionFee: Number(row[2]),
        annualCharge: Number(row[3]),
        practicalCharge: Number(row[4]),
        admissionFee: Number(row[5])
      });
    }
  }

  // 3. Parse Settings
  if (settingsSheet) {
    const data = settingsSheet.getDataRange().getValues();
    // Expecting Row 2 to have data: [SchoolName, LogoUrl, UpiId]
    if (data.length > 1) {
        const row = data[1];
        settings.schoolName = String(row[0]);
        settings.logoUrl = row[1] ? String(row[1]) : null;
        settings.upiId = row[2] ? String(row[2]) : null;
    }
  }

  return JSON.stringify({ students: students, classes: classes, settings: settings });
}

/**
 * SAVES data to Sheets.
 * Automatically creates Sheets and Headers if they are missing.
 */
function saveDataToSheet(jsonData) {
  const data = JSON.parse(jsonData);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // --- HANDLE STUDENTS SHEET ---
  let studentSheet = ss.getSheetByName('Students');
  if (!studentSheet) {
    studentSheet = ss.insertSheet('Students');
    // Create Headers
    studentSheet.appendRow(['ID', 'AccountNo', 'Name', 'FatherName', 'ClassID', 'Session', 'BackBalance', 'Contact', 'AdmissionDate', 'Transactions_JSON', 'PaymentProofs_JSON']);
    studentSheet.setFrozenRows(1);
    // Optional: Format header
    studentSheet.getRange(1, 1, 1, 11).setFontWeight("bold").setBackground("#e0e0e0");
  }
  
  // Clear old data (keep header)
  const lastStudentRow = studentSheet.getLastRow();
  if (lastStudentRow > 1) {
    studentSheet.getRange(2, 1, lastStudentRow - 1, 11).clearContent();
  }

  // Write new data
  if (data.students && data.students.length > 0) {
    const studentRows = data.students.map(s => [
      s.id,
      s.accountNo,
      s.name,
      s.fatherName,
      s.currentClassId,
      s.session,
      s.backBalance,
      s.contactNumber,
      s.admissionDate,
      JSON.stringify(s.transactions),
      JSON.stringify(s.paymentProofs)
    ]);
    // Batch write for performance
    studentSheet.getRange(2, 1, studentRows.length, 11).setValues(studentRows);
  }

  // --- HANDLE CLASSES SHEET ---
  let classSheet = ss.getSheetByName('Classes');
  if (!classSheet) {
    classSheet = ss.insertSheet('Classes');
    classSheet.appendRow(['ClassID', 'ClassName', 'TuitionFee', 'AnnualCharge', 'PracticalCharge', 'AdmissionFee']);
    classSheet.setFrozenRows(1);
    classSheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#e0e0e0");
  }

  const lastClassRow = classSheet.getLastRow();
  if (lastClassRow > 1) {
    classSheet.getRange(2, 1, lastClassRow - 1, 6).clearContent();
  }

  if (data.classes && data.classes.length > 0) {
    const classRows = data.classes.map(c => [
      c.classId,
      c.className,
      c.tuitionFee,
      c.annualCharge,
      c.practicalCharge,
      c.admissionFee
    ]);
    classSheet.getRange(2, 1, classRows.length, 6).setValues(classRows);
  }

  // --- HANDLE SETTINGS SHEET ---
  let settingsSheet = ss.getSheetByName('Settings');
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet('Settings');
    settingsSheet.appendRow(['SchoolName', 'LogoUrl', 'UpiId']);
    settingsSheet.setFrozenRows(1);
    settingsSheet.getRange(1, 1, 1, 3).setFontWeight("bold").setBackground("#e0e0e0");
  } else {
    // Ensure header matches new structure for existing sheets
    settingsSheet.getRange(1, 1, 1, 3).setValues([['SchoolName', 'LogoUrl', 'UpiId']]);
  }
  
  // Always update row 2
  if (data.settings) {
    settingsSheet.getRange(2, 1, 1, 3).setValues([[data.settings.schoolName, data.settings.logoUrl, data.settings.upiId || '']]);
  }

  return "Data Saved Successfully";
}