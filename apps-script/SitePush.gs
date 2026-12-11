/**
 * ອັບເດດລາຄາຄຳໃນເວັບ litpasong.com ທັນທີ ທີ່ແກ້ລາຄາໃນຊີດ "ລາຄາຄຳ"
 * (ໄຟລ໌ແຍກ SitePush.gs ໃນໂປຣເຈັກ Apps Script ດຽວກັບ Code.gs — ບໍ່ແຕະ Code.gs)
 *
 * ການເຮັດວຽກ:
 *   ແກ້ລາຄາ → ລໍຖ້າ 1 ນາທີ (ແກ້ຫຼາຍຊ່ອງຕິດກັນ ສົ່ງເທື່ອດຽວ)
 *   → ສົ່ງລາຄາໄປ GitHub (repository_dispatch "price-edited")
 *   → GitHub Actions ອັບເດດ index.html + prices.json → ເວັບອັບເດດ ~1-2 ນາທີ
 *
 * ຕິດຕັ້ງຄັ້ງດຽວ:
 *   1. Project Settings → Script properties → Add: GITHUB_TOKEN = (fine-grained token ຂອງ repo litpasong, Contents: Read and write)
 *   2. ເລືອກຟັງຊັນ installSitePush ແລ້ວກົດ Run (ອະນຸຍາດສິດ)
 *   ທົດສອບ: ເລືອກ pushPricesToSite ແລ້ວກົດ Run → ເບິ່ງ Execution log
 *   ປິດ: ເລືອກ stopSitePush ແລ້ວກົດ Run
 */
const SITE_PUSH = {
  REPO: 'tobienar-cloud/litpasong',
  EVENT: 'price-edited',
  SHEETS: ['ລາຄາຄຳ', 'ชีต1'],   // ຊື່ແຖບລາຄາ (ໃໝ່, ເກົ່າ)
  RANGE: 'A1:C40',
  DELAY_MS: 60 * 1000,          // ລໍຖ້າ 1 ນາທີຫຼັງແກ້ຄັ້ງສຸດທ້າຍ
};

function installSitePush() {
  if (!PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN')) {
    throw new Error('ຍັງບໍ່ມີ GITHUB_TOKEN ໃນ Script properties');
  }
  ScriptApp.getProjectTriggers()
    .filter(t => ['priceEdited', 'pushPricesToSite'].indexOf(t.getHandlerFunction()) >= 0)
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('priceEdited').forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
  Logger.log('ຕິດຕັ້ງແລ້ວ: ແກ້ລາຄາໃນຊີດ → ເວັບອັບເດດເອງ');
}

function stopSitePush() {
  ScriptApp.getProjectTriggers()
    .filter(t => ['priceEdited', 'pushPricesToSite'].indexOf(t.getHandlerFunction()) >= 0)
    .forEach(t => ScriptApp.deleteTrigger(t));
  Logger.log('ປິດການອັບເດດເວັບອັດຕະໂນມັດແລ້ວ');
}

// ເອີ້ນທຸກຄັ້ງທີ່ແກ້ຊີດ (installable onEdit) — ຕັ້ງເວລາສົ່ງໃໝ່ 1 ນາທີ
function priceEdited(e) {
  try {
    const name = e && e.range ? e.range.getSheet().getName() : '';
    if (SITE_PUSH.SHEETS.indexOf(name) < 0) return;
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return;
    try {
      ScriptApp.getProjectTriggers()
        .filter(t => t.getHandlerFunction() === 'pushPricesToSite')
        .forEach(t => ScriptApp.deleteTrigger(t));
      ScriptApp.newTrigger('pushPricesToSite').timeBased().after(SITE_PUSH.DELAY_MS).create();
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    console.error('priceEdited: ' + err);
  }
}

// ອ່ານລາຄາຈາກຊີດ ແລ້ວສົ່ງໄປ GitHub
function pushPricesToSite() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'pushPricesToSite')
    .forEach(t => ScriptApp.deleteTrigger(t));

  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('ຍັງບໍ່ມີ GITHUB_TOKEN ໃນ Script properties');

  const ss = SpreadsheetApp.getActive();
  const sh = SITE_PUSH.SHEETS.map(n => ss.getSheetByName(n)).filter(Boolean)[0];
  if (!sh) throw new Error('ບໍ່ພົບແຖບລາຄາ');
  const rows = sh.getRange(SITE_PUSH.RANGE).getDisplayValues()
    .filter(r => String(r[0]).trim() !== '')
    .map(r => [String(r[0]), String(r[1]), String(r[2])]);

  const res = UrlFetchApp.fetch('https://api.github.com/repos/' + SITE_PUSH.REPO + '/dispatches', {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    payload: JSON.stringify({ event_type: SITE_PUSH.EVENT, client_payload: { rows: rows } }),
    muteHttpExceptions: true,
  });
  const code = res.getResponseCode();
  if (code !== 204) {
    const msg = 'ສົ່ງລາຄາໄປເວັບບໍ່ສຳເລັດ (HTTP ' + code + '): ' + res.getContentText().slice(0, 300);
    try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Litpasong: ອັບເດດລາຄາເວັບບໍ່ສຳເລັດ', msg); } catch (x) {}
    throw new Error(msg);
  }
  Logger.log('ສົ່ງລາຄາແລ້ວ ' + rows.length + ' ແຖວ · ເວັບຈະອັບເດດໃນ ~1-2 ນາທີ');
}
