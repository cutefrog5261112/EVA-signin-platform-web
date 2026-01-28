/**
 * EVA Signin Platform - Google Apps Script Backend
 * 
 * Sheets used:
 * 1. 倉儲紀錄 (Warehouse): itemId, itemName, quantity, date
 * 2. 領取紀錄 (Records): itemId, userId, userName, status, signedAt, staffId, staffName
 * 3. 組員名單 (Members): userId, userName, department
 * 4. 發放人員名單 (Staffs): staffId, staffName, role
 */

const CONFIG = {
  SHEETS: {
    WAREHOUSE: '倉儲紀錄',
    RECORDS: '領取紀錄',
    MEMBERS: '組員名單',
    STAFFS: '發放人員名單'
  }
};

function doGet(e) {
  const action = e.parameter.action;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  try {
    switch (action) {
      case 'getWarehouse':
        return createJsonResponse(getSheetData(ss.getSheetByName(CONFIG.SHEETS.WAREHOUSE)));
      case 'getMembers':
        return createJsonResponse(getSheetData(ss.getSheetByName(CONFIG.SHEETS.MEMBERS)));
      case 'getStaffs':
        return createJsonResponse(getSheetData(ss.getSheetByName(CONFIG.SHEETS.STAFFS)));
      case 'getReports':
        return createJsonResponse(getSheetData(ss.getSheetByName(CONFIG.SHEETS.RECORDS)));
      case 'getDashboard':
        return createJsonResponse({
          warehouse: getSheetData(ss.getSheetByName(CONFIG.SHEETS.WAREHOUSE)),
          records: getSheetData(ss.getSheetByName(CONFIG.SHEETS.RECORDS))
        });
      default:
        return createJsonResponse({ error: 'Invalid action' }, 400);
    }
  } catch (err) {
    return createJsonResponse({ error: err.toString() }, 500);
  }
}

function doPost(e) {
  let params;
  try {
    params = JSON.parse(e.postData.contents);
  } catch (err) {
    return createJsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const action = params.action;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  try {
    switch (action) {
      case 'addWarehouse':
        const whSheet = ss.getSheetByName(CONFIG.SHEETS.WAREHOUSE);
        whSheet.appendRow([
          params.itemId,
          params.itemName,
          params.quantity,
          params.date || new Date().toISOString()
        ]);
        return createJsonResponse({ success: true });

      case 'submitDistribution':
        const recordSheet = ss.getSheetByName(CONFIG.SHEETS.RECORDS);
        
        // 檢查重複領取 (Check for duplicate)
        const records = recordSheet.getDataRange().getValues();
        const headers = records.shift();
        const itemIdIdx = headers.indexOf('itemId');
        const userIdIdx = headers.indexOf('userId');
        
        const alreadyReceived = records.some(row => 
          row[itemIdIdx] === params.itemId && row[userIdIdx] === params.userId
        );
        
        if (alreadyReceived) {
          return createJsonResponse({ 
            success: false, 
            message: '此組員已領取過該物品' 
          });
        }
        
        // 寫入領取紀錄
        recordSheet.appendRow([
          params.itemId,
          params.userId,
          params.userName,
          params.status || 1, // 1: 已領取
          params.signedAt || new Date().toISOString(),
          params.staffId,
          params.staffName
        ]);
        
        return createJsonResponse({ success: true });

      default:
        return createJsonResponse({ error: 'Invalid action' }, 400);
    }
  } catch (err) {
    return createJsonResponse({ error: err.toString() }, 500);
  }
}

/**
 * Helper to get sheet data as array of objects
 */
function getSheetData(sheet) {
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data.shift();
  return data.map(row => {
    let obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

/**
 * Helper to create JSON response
 */
function createJsonResponse(data, status = 200) {
  const output = JSON.stringify(data);
  return ContentService.createTextOutput(output)
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Initialize sheets if they don't exist
 */
function initSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = [
    { name: CONFIG.SHEETS.WAREHOUSE, headers: ['itemId', 'itemName', 'quantity', 'date'] },
    { name: CONFIG.SHEETS.RECORDS, headers: ['itemId', 'userId', 'userName', 'status', 'signedAt', 'staffId', 'staffName'] },
    { name: CONFIG.SHEETS.MEMBERS, headers: ['userId', 'userName', 'department'] },
    { name: CONFIG.SHEETS.STAFFS, headers: ['staffId', 'staffName', 'role'] }
  ];
  
  sheets.forEach(s => {
    let sheet = ss.getSheetByName(s.name);
    if (!sheet) {
      sheet = ss.insertSheet(s.name);
      sheet.appendRow(s.headers);
    }
  });
}
