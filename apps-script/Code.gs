/**
 * ລະບົບສັ່ງຊື້ຄຳອອນລາຍ ຮ້ານຄຳ ລິດປະສົງ (Litpasong Jewelry)
 * Google Apps Script — ວາງໃນ Google Sheet ລາຄາຄຳ (Extensions → Apps Script)
 *
 * ໜ້າເວັບ https://litpasong.com/order.html ສົ່ງຄຳສັ່ງຊື້ມາທີ່ນີ້.
 * ລາຄາຄິດໄລ່ຈາກຊີດ "ລາຄາຄຳ" (ຊື່ເກົ່າ "ชีต1") ສະເໝີ ລູກຄ້າແກ້ລາຄາເອງບໍ່ໄດ້.
 */

// ---------- ການຕັ້ງຄ່າ ----------
const CFG = {
  PRICE_SHEET: 'ລາຄາຄຳ',
  PRICE_SHEET_OLD: 'ชีต1',      // ຊື່ເກົ່າ ໃຊ້ໄດ້ທັງສອງຊື່
  PRICE_RANGE: 'A5:C20',
  BUY_RANGE: 'A5:E20',         // ຖັນ E = ລາຄາຊື້ເຂົ້າຂອງແຕ່ລະນ້ຳໜັກ       // ແຖວ 17–19 = ຄຳແທ່ງ 1 ສະຫຼຶງ, 2 ສະຫຼຶງ, 2 ບາດ (ຕັ້ງເປີເຊັນໃນຖັນ B ກ່ອນ ຈຶ່ງຂຶ້ນໃຫ້ລູກຄ້າເລືອກ)
  ORDER_SHEET: 'ຄຳສັ່ງຊື້',
  SLIP_FOLDER: 'ສະລິບໂອນເງິນ Litpasong',
  PHOTO_FOLDER: 'ຮູບລູກຄ້າ Litpasong',
  NOTIFY_EMAIL: '',            // ອີເມວແຈ້ງເຕືອນບິນໃໝ່ (ວ່າງ = ໃຊ້ອີເມວເຈົ້າຂອງຊີດ)
  ADMIN_WHATSAPP: '+8562097170747', // WhatsApp ແອັດມິນ ຮັບແຈ້ງເຕືອນບິນໃໝ່
  // ກະແຈ CallMeBot ເກັບໃນ Project Settings → Script properties ຊື່ CALLMEBOT_APIKEY (ບໍ່ໃສ່ໃນໂຄດ)
  PAY_MINUTES: 15,             // ລັອກລາຄາ 15 ນາທີ (3 ນາທີ 21/12 → 15 ນາທີ 22/12/2026)
  STATS_SHEET: 'ສະຖິຕິເຂົ້າເວັບ',
  LATE_SLIP_HOURS: 24,         // ໝົດເວລາແລ້ວ ຍັງແນບສະລິບໄດ້ພາຍໃນ 24 ຊົ່ວໂມງ (ແອັດມິນກວດເວລາໂອນ)
  PICKUP_MONTHS: 0,            // 0 = ຮັບຄຳໄດ້ບໍ່ຈຳກັດເວລາ (ຕັ້ງແຕ່ 31/10/2026)
  MAX_GRAMS: 75,               // ສູງສຸດ 5 ບາດ (75 ກຣາມ) ຕໍ່ບິນ
  TZ: 'Asia/Vientiane',
  SELL_FROM: '10:00',          // ເລີ່ມຊື້ຄຳອອນລາຍ (ເວລາລາວ)
  SELL_TO: '19:00',            // ປິດອອມເປັນນ້ຳໜັກ ແລະ ແລກເງິນອອມເປັນຄຳ (ຈາກ 15:30 → 19:00, 27/12/2026)
  SAVE_FROM: '08:00',          // ອອມເປັນເງິນ: ຝາກເງິນ ແລະ ຖອນເງິນ 08:00–19:00 (27/12/2026)
  SAVE_TO: '19:00',
  // ---- ກັນການຍິງລະບົບ (rate limit) ----
  MAX_IMAGE_BYTES: 1500000,    // ຮູບລູກຄ້າ ແລະ ສະລິບ ບໍ່ເກີນ 1.5 MB (ແອັບ ແລະ ເວັບຫຍໍ້ຮູບໃຫ້ແລ້ວ)
  BILLS_PER_PHONE_HOUR: 5,     // ເບີດຽວສ້າງບິນໄດ້ບໍ່ເກີນ 5 ບິນ ຕໍ່ຊົ່ວໂມງ
  BILLS_PER_10MIN: 30,         // ທັງລະບົບສ້າງບິນໄດ້ບໍ່ເກີນ 30 ບິນ ຕໍ່ 10 ນາທີ
  SLIPS_PER_BILL: 3,           // ແນບສະລິບຊ້ຳໄດ້ບໍ່ເກີນ 3 ເທື່ອ ຕໍ່ບິນ
  UPLOADS_PER_HOUR: 60,        // ທັງລະບົບອັບໂຫຼດສະລິບໄດ້ບໍ່ເກີນ 60 ເທື່ອ ຕໍ່ຊົ່ວໂມງ
  LOGIN_FAILS_15MIN: 60,       // ທັງລະບົບໃສ່ PIN ຜິດໄດ້ບໍ່ເກີນ 60 ເທື່ອ ຕໍ່ 15 ນາທີ
  SAVINGS_OPEN: true,          // ອອມເປັນເງິນ (ຝາກເງິນ ແລກຄຳ) ເປີດຄືນໃນແອັບເວັບ 21/12/2026 (ເຄີຍປິດ 15/11/2026)
};

// ນ້ຳໜັກ (ກຣາມ) ຂອງແຕ່ລະແຖວໃນຊີດ: 1 ບາດ = 15 g = 4 ສະຫຼຶງ = 40 ຫຸນ
const ITEMS = {
  '1 ບາດ':                 { name: 'ຄຳຮູບປະພັນ 1 ບາດ',   grams: 15,    kind: 'jewelry' },
  '2 ສະຫຼຶງ':              { name: 'ຄຳຮູບປະພັນ 2 ສະຫຼຶງ', grams: 7.5,   kind: 'jewelry' },
  '1 ສະຫຼຶງ':              { name: 'ຄຳຮູບປະພັນ 1 ສະຫຼຶງ', grams: 3.75,  kind: 'jewelry' },
  '5 ຫຸນ':                 { name: 'ຄຳຮູບປະພັນ 5 ຫຸນ',    grams: 1.875, kind: 'jewelry' },
  '3 ຫຸນ':                 { name: 'ຄຳຮູບປະພັນ 3 ຫຸນ',    grams: 1.125, kind: 'jewelry' },
  '2 ຫຸນ':                 { name: 'ຄຳຮູບປະພັນ 2 ຫຸນ',    grams: 0.75,  kind: 'jewelry' },
  '1 ຫຸນ':                 { name: 'ຄຳຮູບປະພັນ 1 ຫຸນ',    grams: 0.375, kind: 'jewelry' },
  'ຄຳແທ່ງ 1 ກຣາມ':          { name: 'ຄຳແທ່ງ 1 ກຣາມ',       grams: 1,     kind: 'bar' },
  'ລາຄາຂາຍຄຳແທ່ງ 1 ບາດ':    { name: 'ຄຳແທ່ງ 1 ບາດ',        grams: 15,    kind: 'bar' },
  'ຄຳແທ່ງ 1 ສະຫຼຶງ':        { name: 'ຄຳແທ່ງ 1 ສະຫຼຶງ',     grams: 3.75,  kind: 'bar' },
  'ຄຳແທ່ງ 2 ສະຫຼຶງ':        { name: 'ຄຳແທ່ງ 2 ສະຫຼຶງ',     grams: 7.5,   kind: 'bar' },
  'ຄຳແທ່ງ 2 ບາດ':           { name: 'ຄຳແທ່ງ 2 ບາດ',        grams: 30,    kind: 'bar' },
};

const STATUS = {
  WAIT_PAY: 'ລໍຖ້າໂອນເງິນ',
  WAIT_CHECK: 'ລໍຖ້າກວດເງິນ',
  READY: 'ຈ່າຍແລ້ວ ພ້ອມຮັບ',
  DONE: 'ຮັບຄຳແລ້ວ',
  SOLD: 'ຂາຍຄືນໃຫ້ຮ້ານ',   // ລູກຄ້າຂາຍຄືນທາງ WhatsApp ບໍ່ໄດ້ມາຮັບຄຳ: ໃສ່ລາຄາຮັບຊື້ຄືນ ແລະ ສະລິບໂອນໃຫ້ລູກຄ້າ ໃນຖັນທ້າຍ
  CANCEL: 'ຍົກເລີກ',
  EXPIRED: 'ໝົດເວລາໂອນ',
};

const HEAD = ['ເລກບິນ', 'ເວລາສັ່ງ', 'ຊື່ລູກຄ້າ', 'ເບີໂທ', 'ລາຍການ', 'ຈຳນວນ', 'ນ້ຳໜັກ (g)',
  'ລາຄາຕໍ່ໜ່ວຍ (ກີບ)', 'ຍອດໂອນ (ກີບ)', 'ໂອນກ່ອນ', 'ສະລິບ', 'ເວລາແນບສະລິບ',
  'ສະຖານະ', 'ຮັບຄຳພາຍໃນ', 'ໝາຍເຫດແອັດມິນ', 'token', 'pin',
  'ລິ້ງໃບຈອງ', 'ເວລາຢືນຢັນເງິນ', 'ເວລາຮັບຄຳ', 'ນັດມາຮັບ',
  'ວັນເດືອນປີເກີດ', 'ບ້ານ', 'ເມືອງ', 'ແຂວງ', 'ຮູບລູກຄ້າ',
  'ເວລາຂາຍຄືນ', 'ລາຄາຮັບຊື້ຄືນ (ກີບ)', 'ສະລິບໂອນໃຫ້ລູກຄ້າ', 'ຮູບສະລິບ', 'ຜົນກວດສະລິບ'];  // ຜົນກວດສະລິບ: ລະບົບອ່ານສະລິບ ທຽບກັບບິນ (29/12/2026)
const SITE = 'https://litpasong.com/';
const SAVINGS_CLOSED = 'ບໍລິການຝາກເງິນປິດແລ້ວ · ຊື້ຄຳເປັນນ້ຳໜັກໄດ້ທີ່ https://litpasong.com/order.html ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747';
const COL = Object.fromEntries(HEAD.map((h, i) => [h, i + 1]));

// ---------- ຕິດຕັ້ງຄັ້ງດຽວ: ກົດ Run ຟັງຊັນ setup ----------
function setup() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(CFG.ORDER_SHEET);
  if (!sh) sh = ss.insertSheet(CFG.ORDER_SHEET);
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
  sh.setFrozenRows(1);
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(Object.values(STATUS), true).build();
  sh.getRange(2, COL['ສະຖານະ'], 2000, 1).setDataValidation(rule);
  sh.hideColumns(COL['token']);
  sh.hideColumns(COL['pin']);
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('PIN_SALT')) props.setProperty('PIN_SALT', Utilities.getUuid());
  folder_();
  saveSheet_();
  return 'ok';
}

// ---------- ຈຸດຮັບຄຳຂໍຈາກໜ້າເວັບ ----------
function doGet(e) {
  const p = e.parameter || {};
  try {
    if (p.action !== 'items' && p.action !== 'hit') switchGate_();
    expireSweep_();
    if (p.action === 'items') return json_({ ok: true, items: items_(), rules: rules_(), buy: buy_(), stamp: priceStamp_() });
    // ໃບຈອງຕ້ອງໃສ່ PIN (30/12/2026): GET ບໍ່ຮັບ PIN (ບໍ່ໃຫ້ PIN ຢູ່ໃນ URL) → ໃຊ້ POST order_view
    if (p.action === 'order') { const o = find_(p.bill, p.t); return json_({ ok: false, needPin: true, last4: last4_(o.phone), error: 'ກະລຸນາໃສ່ PIN ເພື່ອເບິ່ງໃບຈອງ' }); }
    if (/^save_/.test(String(p.action || '')) && !CFG.SAVINGS_OPEN) return json_({ ok: false, error: SAVINGS_CLOSED });
    if (p.action === 'save_info') { const r = saveRef_(); return json_(Object.assign({ ok: true, cap: r.cap, perGram: r.perGram, priceAt: r.at, feePct: SAVE.FEE_PCT, feeMin: SAVE.FEE_MIN }, sellHours_())); }
    if (p.action === 'save_tx') { const t = saveFind_(p.id, p.t); return json_({ ok: false, needPin: true, last4: last4_(t.phone), error: 'ກະລຸນາໃສ່ PIN' }); }
    if (p.action === 'hit') return json_(Object.assign({ ok: true }, hit_(p.add === '1', p.dev)));
    if (p.action === 'inst') return json_(Object.assign({ ok: true }, inst_(p.id, p.dev)));
    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err), needPin: !!err.needPin, last4: err.last4 || '' });
  }
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad request' }); }
  try {
    if (!/^staff_/.test(String(body.action || ''))) switchGate_(); // ໜ້າພະນັກງານໃຊ້ໄດ້ສະເໝີ ເຖິງປິດຮ້ານ
    expireSweep_();
    if (body.action === 'staff_home') return json_(Object.assign({ ok: true }, staffHome_(body)));
    if (body.action === 'staff_confirm') return json_(Object.assign({ ok: true }, staffConfirm_(body)));
    if (body.action === 'staff_slip_img') return json_(Object.assign({ ok: true }, staffSlipImg_(body)));
    if (body.action === 'create') return json_({ ok: true, order: create_(body) });
    if (body.action === 'order_view') { const o = find_(body.bill, body.t); viewPin_('o' + o.bill, o.phone, o.pin, body.pin); return json_({ ok: true, order: ownerOrder_(publicOrder_(o)) }); }
    if (body.action === 'order_proxy') return json_({ ok: true, order: orderProxy_(body) });
    if (body.action === 'lai_slip') return json_(Object.assign({ ok: true }, laiSlip_(body)));
    if (body.action === 'sell_request') return json_(Object.assign({ ok: true }, sellRequest_(body)));
    if (body.action === 'staff_lookup_group') return json_(Object.assign({ ok: true }, staffLookupGroup_(body)));
    if (body.action === 'staff_pickup_group') return json_(Object.assign({ ok: true }, staffPickupGroup_(body)));
    if (body.action === 'staff_payout') return json_(Object.assign({ ok: true }, staffPayout_(body)));
    if (body.action === 'staff_sell_set') return json_({ ok: true, sell: staffSellSet_(body) });
    if (body.action === 'staff_sellreq_ok') return json_(Object.assign({ ok: true }, staffSellReqOk_(body)));
    if (body.action === 'save_view') { const t = saveFind_(body.id, body.t); viewPin_('s' + t.id, t.phone, t.pin, body.pin); return json_({ ok: true, tx: savePublic_(t) }); }
    if (body.action === 'appt') return json_({ ok: true, order: privOrder_(setAppt_(body), body) });
    if (body.action === 'slip') return json_({ ok: true, order: privOrder_(slip_(body), body) });
    if (body.action === 'history') return json_({ ok: true, orders: history_(body) });
    if (body.action === 'profile') return json_(Object.assign({ ok: true }, profile_(body)));
    if (body.action === 'register') return json_(Object.assign({ ok: true }, register_(body)));
    if (body.action === 'member_face') return json_(Object.assign({ ok: true }, memberFace_(body)));
    if (body.action === 'member_avatar_get') return json_(Object.assign({ ok: true }, memberAvatarGet_(body)));
    if (body.action === 'member_avatar') return json_(Object.assign({ ok: true }, memberAvatarSet_(body)));
    if (body.action === 'member_info') return json_(Object.assign({ ok: true }, memberSetInfo_(body)));
    if (body.action === 'member_get') return json_(Object.assign({ ok: true }, memberGetInfo_(body)));
    if (body.action === 'receipt_add') return json_(Object.assign({ ok: true }, receiptAdd_(body)));
    if (body.action === 'receipt_list') return json_(Object.assign({ ok: true }, receiptList_(body)));
    if (body.action === 'receipt_get') return json_(Object.assign({ ok: true }, receiptGet_(body)));
    if (body.action === 'receipt_del') return json_(Object.assign({ ok: true }, receiptDel_(body)));
    if (body.action === 'staff_member') return json_(Object.assign({ ok: true }, staffMember_(body)));
    if (body.action === 'staff_points_add') return json_(Object.assign({ ok: true }, staffPointsAdd_(body)));
    if (body.action === 'staff_points_redeem') return json_(Object.assign({ ok: true }, staffPointsRedeem_(body)));
    if (body.action === 'staff_overview') return json_(Object.assign({ ok: true }, staffOverview_(body)));
    if (body.action === 'staff_search') return json_(Object.assign({ ok: true }, staffSearch_(body)));
    if (body.action === 'staff_del_list') return json_(Object.assign({ ok: true }, staffDelList_(body)));
    if (body.action === 'staff_del_do') return json_(Object.assign({ ok: true }, staffDelDo_(body)));
    if (body.action === 'staff_cash') return json_(Object.assign({ ok: true }, staffCash_(body)));
    if (body.action === 'staff_unpaid') return json_(Object.assign({ ok: true }, staffUnpaid_(body)));
    if (body.action === 'staff_recon_get') return json_(Object.assign({ ok: true }, staffReconGet_(body)));
    if (body.action === 'staff_recon_save') return json_(Object.assign({ ok: true }, staffReconSave_(body)));
    if (body.action === 'staff_recon_ocr') return json_(Object.assign({ ok: true }, staffReconOcr_(body)));
    if (body.action === 'staff_auto_set') return json_(Object.assign({ ok: true }, staffAutoSet_(body)));
    if (body.action === 'staff_auto_ok') return json_(Object.assign({ ok: true }, staffAutoOk_(body)));
    if (body.action === 'staff_attach_slip') return json_(Object.assign({ ok: true }, staffAttachSlip_(body)));
    if (body.action === 'staff_paid_late') return json_(Object.assign({ ok: true }, staffPaidLate_(body)));
    if (body.action === 'reset_start') return json_(Object.assign({ ok: true }, resetStart_(body)));
    if (body.action === 'reset_status') return json_(Object.assign({ ok: true }, resetStatus_(body)));
    if (body.action === 'reset_finish') return json_(Object.assign({ ok: true }, resetFinish_(body)));
    if (body.action === 'staff_resets') return json_(Object.assign({ ok: true }, staffResets_(body)));
    if (body.action === 'staff_reset_approve') return json_(Object.assign({ ok: true }, staffResetApprove_(body)));
    if (body.action === 'staff_lookup') return json_(Object.assign({ ok: true }, staffLookup_(body)));
    if (body.action === 'staff_pickup') return json_(Object.assign({ ok: true }, staffPickup_(body)));
    if (body.action === 'staff_proxy') return json_(Object.assign({ ok: true }, staffProxy_(body)));
    if (body.action === 'delete_request') return json_(Object.assign({ ok: true }, deleteRequest_(body)));
    if (/^save_/.test(String(body.action || '')) && !CFG.SAVINGS_OPEN) return json_({ ok: false, error: SAVINGS_CLOSED });
    if (body.action === 'save_deposit') return json_(Object.assign({ ok: true }, saveDeposit_(body)));
    if (body.action === 'save_slip') return json_({ ok: true, tx: saveSlip_(body) });
    if (body.action === 'save_account') return json_(Object.assign({ ok: true }, saveAccount_(body)));
    if (body.action === 'save_redeem') return json_(Object.assign({ ok: true }, saveRedeem_(body)));
    if (body.action === 'save_withdraw') return json_(Object.assign({ ok: true }, saveWithdraw_(body)));
    if (body.action === 'save_payslip') return json_(Object.assign({ ok: true }, savePaySlip_(body)));
    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err), needPin: !!err.needPin, last4: err.last4 || '' });
  }
}

// ---------- ລາຍການ ແລະ ລາຄາ ----------
function items_() {
  const rows = priceSheet_().getRange(CFG.PRICE_RANGE).getValues();
  const out = [];
  rows.forEach(r => {
    const label = String(r[0]).trim();
    const info = ITEMS[label];
    const price = Number(String(r[2]).replace(/[^0-9.]/g, ''));
    if (info && price > 0) out.push({ id: label, name: info.name, grams: info.grams, kind: info.kind, price: price });
  });
  // ຄຳຮູບປະພັນກ່ອນ ແລ້ວຄຳແທ່ງ ລຽງຈາກໃຫຍ່ຫາໜ້ອຍ ບໍ່ຂຶ້ນກັບລຳດັບແຖວໃນຊີດ
  return out.sort((a, b) => (a.kind === b.kind ? b.grams - a.grams : a.kind === 'jewelry' ? -1 : 1));
}

// ລາຄາຮັບຊື້ສຳລັບສະແດງໜ້າເວັບ ແລະ ທີວີໃນຮ້ານ (ບໍ່ສົ່ງແຖວ "ຊື້ເຂົ້າ ຮູບປະພັນດີ")
// buy_jewelry = C14, buy_bar_max = C16 ("ຊື້ເຂົ້າ ຄຳແທ່ງ" ຫຼື ຊື່ເກົ່າ "ຊື້ເຂົ້າ ຄຳແທ່ງສູງສຸດ")
// rows = ລາຄາຊື້ເຂົ້າໃນຖັນ E ຕາມຊື່ແຖວ ເຊັ່ນ { '1 ສະຫຼຶງ': 10410000, 'ຄຳແທ່ງ 1 ສະຫຼຶງ': 10650000 }
function buy_() {
  const BUY = { 'ຊື້ເຂົ້າຮູບປະພັນ': 'buy_jewelry', 'ຊື້ເຂົ້າຄຳແທ່ງ': 'buy_bar_max', 'ຊື້ເຂົ້າຄຳແທ່ງສູງສຸດ': 'buy_bar_max' };
  const rows = priceSheet_().getRange(CFG.BUY_RANGE).getValues();
  const out = { rows: {} };
  const num = v => Number(String(v).replace(/[^0-9.]/g, ''));
  rows.forEach(r => {
    const label = String(r[0]).trim();
    const key = BUY[label.replace(/\s+/g, '')];
    if (key && num(r[2]) > 0) out[key] = num(r[2]);
    if (ITEMS[label] && num(r[4]) > 0) out.rows[label] = num(r[4]);
  });
  return out;
}

// ເວລາອັບເດດລາຄາ ຈາກເຊວ D1 ຂອງຊີດລາຄາ ("ອັບເດດລາຄາ: 26-11-2026 10:05") ໃຫ້ແອັບສະແດງຕົງກັບຊີດທັນທີ
function priceStamp_() {
  try {
    const v = String(priceSheet_().getRange('D1').getDisplayValue());
    const m = /(\d{1,2})-(\d{1,2})-(\d{4})\s+(\d{1,2}:\d{2})/.exec(v);
    return m ? 'ອັບເດດ ວັນທີ ' + m[1].padStart(2, '0') + '/' + m[2].padStart(2, '0') + '/' + m[3] + ' ເວລາ ' + m[4] + ' ໂມງ' : '';
  } catch (e) {
    return '';
  }
}

function rules_() {
  return Object.assign({ payMinutes: CFG.PAY_MINUTES, pickupMonths: CFG.PICKUP_MONTHS, maxGrams: CFG.MAX_GRAMS }, sellHours_());
}

// ---------- ເວລາເປີດຊື້ຄຳອອນລາຍ ----------
function sellHours_() {
  return { sellFrom: CFG.SELL_FROM, sellTo: CFG.SELL_TO, saveFrom: CFG.SAVE_FROM, saveTo: CFG.SAVE_TO, nowMs: Date.now() };
}
// ອອມເປັນເງິນ (ຝາກເງິນ ແລະ ຖອນເງິນ): 8:00–20:00
function saveGate_(what) {
  const t = Utilities.formatDate(new Date(), CFG.TZ, 'HH:mm');
  if (t < CFG.SAVE_FROM || t >= CFG.SAVE_TO) {
    throw new Error((what || 'ຝາກເງິນອອມ') + 'ໄດ້ທຸກມື້ ເວລາ ' + CFG.SAVE_FROM + '–' + CFG.SAVE_TO + ' ນ. ເທົ່ານັ້ນ ກະລຸນາກັບມາໃໝ່ໃນເວລາດັ່ງກ່າວ');
  }
}
function sellGate_() {
  const t = Utilities.formatDate(new Date(), CFG.TZ, 'HH:mm');
  if (t < CFG.SELL_FROM || t >= CFG.SELL_TO) {
    throw new Error('ສັ່ງຊື້ຄຳອອນລາຍໄດ້ທຸກມື້ ເວລາ ' + CFG.SELL_FROM + '–' + CFG.SELL_TO + ' ນ. ເທົ່ານັ້ນ ກະລຸນາກັບມາໃໝ່ໃນເວລາດັ່ງກ່າວ');
  }
}

// ---------- ສ້າງບິນ (ລັອກລາຄາ) ----------
// ລູກຄ້າທີ່ເຄີຍອອມແລ້ວ (ເບີ + PIN ຕົງ): ໃຊ້ຊື່ ວັນເກີດ ທີ່ຢູ່ ແລະ ຮູບ ຈາກບິນລ່າສຸດ ບໍ່ຕ້ອງໃສ່ຊ້ຳ (21/12/2026)
function prevCustomer_(phone, pin) {
  const p8 = phone8_(phone), h = pinHash_(p8, String(pin || ''));
  const sh = orders_(), last = sh.getLastRow();
  if (last < 2) return null;
  const rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i], g = k => r[COL[k] - 1];
    if (phone8_(g('ເບີໂທ')) !== p8 || g('pin') !== h || !g('ບ້ານ')) continue;
    let dob = g('ວັນເດືອນປີເກີດ');
    if (dob instanceof Date) dob = Utilities.formatDate(dob, CFG.TZ, 'yyyy-MM-dd');
    else { const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(dob)); dob = m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : ''; }
    const name = String(g('ຊື່ລູກຄ້າ') || '').trim(), sp = name.indexOf(' ');
    return { first: sp > 0 ? name.slice(0, sp) : name, last: sp > 0 ? name.slice(sp + 1) : '-', dob: dob,
      village: g('ບ້ານ'), district: g('ເມືອງ'), province: g('ແຂວງ'), photoUrl: String(g('ຮູບລູກຄ້າ') || '') };
  }
  return memberPrev_(p8, h);
}
// ບໍ່ເຄີຍມີບິນ ແຕ່ສະໝັກສະມາຊິກພ້ອມທີ່ຢູ່ແລ້ວ → ໃຊ້ຂໍ້ມູນຈາກຊີດ "ສະມາຊິກ" (ບໍ່ຖາມຊ້ຳ)
function memberPrev_(p8, h) {
  const m = memberOf_(p8);
  if (!m || m.pin !== h || !m.village) return null;
  const dm = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(m.dob);
  const sp = m.name.indexOf(' ');
  return { first: sp > 0 ? m.name.slice(0, sp) : m.name, last: sp > 0 ? m.name.slice(sp + 1) : '-',
    dob: dm ? dm[3] + '-' + ('0' + dm[2]).slice(-2) + '-' + ('0' + dm[1]).slice(-2) : '', village: m.village, district: m.district, province: m.province, photoUrl: m.face };
}

function create_(b) {
  sellGate_();
  let prev = null;
  if (!text_(b.first, 40) || !b.dob || !text_(b.village, 60)) {
    prev = prevCustomer_(b.phone, b.pin);
    if (prev) b = Object.assign({}, b, { first: prev.first, last: prev.last, dob: prev.dob, village: prev.village, district: prev.district, province: prev.province });
  }
  const first = text_(b.first, 40), last = text_(b.last, 40), phone = clean_(b.phone, 30);
  if (!first) throw new Error('ກະລຸນາໃສ່ຊື່');
  if (!last) throw new Error('ກະລຸນາໃສ່ນາມສະກຸນ');
  const name = first + ' ' + last;
  const dob = String(b.dob || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || dob < '1900-01-01' || dob > Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd')) throw new Error('ກະລຸນາໃສ່ວັນເດືອນປີເກີດໃຫ້ຖືກຕ້ອງ');
  const village = text_(b.village, 60), district = text_(b.district, 60), province = text_(b.province, 60);
  if (!village || !district || !province) throw new Error('ກະລຸນາໃສ່ທີ່ຢູ່ ບ້ານ ເມືອງ ແຂວງ ໃຫ້ຄົບ');
  const photo = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.photo || ''));
  if (!/^[0-9+ ()-]{8,20}$/.test(phone) || phone8_(phone).length < 8) throw new Error('ເບີໂທບໍ່ຖືກຕ້ອງ');
  const pin = String(b.pin || '');
  if (!/^[0-9]{6}$/.test(pin)) throw new Error('ລະຫັດ PIN ຕ້ອງເປັນຕົວເລກ 6 ໂຕ');
  if (!knownPin_(phone8_(phone)) && weakPin_(pin, phone, dob)) throw new Error('PIN ນີ້ເດົາງ່າຍເກີນໄປ (ເລກຊ້ຳ ເລກລຽງ ເບີໂທ ຫຼື ວັນເກີດ) ກະລຸນາຕັ້ງ PIN ໃໝ່');
  const qty = Math.floor(Number(b.qty));
  if (!(qty >= 1 && qty <= 40)) throw new Error('ຈຳນວນບໍ່ຖືກຕ້ອງ');
  const item = items_().find(i => i.id === b.item);
  if (!item) throw new Error('ບໍ່ພົບລາຍການນີ້ ຫຼື ລາຄາຍັງບໍ່ພ້ອມ');
  const grams = Math.round(item.grams * qty * 1000) / 1000;
  limit_('bill10', CFG.BILLS_PER_10MIN, 600, 'ຕອນນີ້ມີຄົນສັ່ງຫຼາຍ ກະລຸນາລອງໃໝ່ໃນ 10 ນາທີ ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747');
  limit_('billp_' + phone8_(phone), CFG.BILLS_PER_PHONE_HOUR, 3600, 'ເບີນີ້ສ້າງບິນຫຼາຍເກີນໄປ ກະລຸນາລໍຖ້າ 1 ຊົ່ວໂມງ ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747');
  const known = knownPin_(phone8_(phone));
  if (known && known !== pinHash_(phone8_(phone), pin)) throw new Error('PIN ບໍ່ຖືກຕ້ອງ (ເບີນີ້ເປັນສະມາຊິກແລ້ວ ໃຊ້ PIN ເດີມ)');
  const appt = appt_(b.pickDate, b.pickTime);
  if (grams > CFG.MAX_GRAMS + 1e-9) throw new Error('ສັ່ງໄດ້ສູງສຸດ ' + (CFG.MAX_GRAMS / 15) + ' ບາດ (' + CFG.MAX_GRAMS + ' ກຣາມ) ຕໍ່ບິນ ຫຼາຍກວ່ານີ້ກະລຸນາທັກແອັດມິນ');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = orders_();
    const now = new Date();
    const day = Utilities.formatDate(now, CFG.TZ, 'yyyyMMdd');
    const prefix = 'LPS-' + day + '-';
    const last = sh.getLastRow();
    let n = 0;
    if (last > 1) {
      sh.getRange(2, 1, last - 1, 1).getValues().forEach(r => {
        const s = String(r[0]);
        if (s.indexOf(prefix) === 0) n = Math.max(n, Number(s.slice(prefix.length)) || 0);
      });
    }
    const bill = prefix + ('000' + (n + 1)).slice(-4);
    const due = new Date(now.getTime() + CFG.PAY_MINUTES * 60000);
    let pickup = 'ບໍ່ຈຳກັດເວລາ';
    if (CFG.PICKUP_MONTHS > 0) { pickup = new Date(now); pickup.setMonth(pickup.getMonth() + CFG.PICKUP_MONTHS); }
    const token = Utilities.getUuid().replace(/-/g, '');
    const row = new Array(HEAD.length).fill('');
    row[COL['ເລກບິນ'] - 1] = bill;
    row[COL['ເວລາສັ່ງ'] - 1] = now;
    row[COL['ຊື່ລູກຄ້າ'] - 1] = name;
    row[COL['ເບີໂທ'] - 1] = "'" + phone;
    row[COL['ລາຍການ'] - 1] = item.name;
    row[COL['ຈຳນວນ'] - 1] = qty;
    row[COL['ນ້ຳໜັກ (g)'] - 1] = grams;
    row[COL['ລາຄາຕໍ່ໜ່ວຍ (ກີບ)'] - 1] = item.price;
    row[COL['ຍອດໂອນ (ກີບ)'] - 1] = item.price * qty;
    row[COL['ໂອນກ່ອນ'] - 1] = due;
    row[COL['ສະຖານະ'] - 1] = STATUS.WAIT_PAY;
    row[COL['ຮັບຄຳພາຍໃນ'] - 1] = pickup;
    row[COL['token'] - 1] = token;
    row[COL['pin'] - 1] = pinHash_(phone, pin);
    row[COL['ນັດມາຮັບ'] - 1] = appt;
    const dp = dob.split('-');
    row[COL['ວັນເດືອນປີເກີດ'] - 1] = "'" + dp[2] + '/' + dp[1] + '/' + dp[0];
    row[COL['ບ້ານ'] - 1] = village;
    row[COL['ເມືອງ'] - 1] = district;
    row[COL['ແຂວງ'] - 1] = province;
    if (!photo) { const fu = faceUrl_(phone8_(phone)); if (fu) row[COL['ຮູບລູກຄ້າ'] - 1] = fu; else if (prev && prev.photoUrl) row[COL['ຮູບລູກຄ້າ'] - 1] = prev.photoUrl; }
    if (photo) {
      const bytes = Utilities.base64Decode(photo[3]);
      if (bytes.length <= CFG.MAX_IMAGE_BYTES) {
        const it = DriveApp.getFoldersByName(CFG.PHOTO_FOLDER);
        const fd = it.hasNext() ? it.next() : DriveApp.createFolder(CFG.PHOTO_FOLDER);
        row[COL['ຮູບລູກຄ້າ'] - 1] = fd.createFile(Utilities.newBlob(bytes, photo[1], bill + '-' + phone8_(phone) + '.' + (photo[2] === 'jpeg' ? 'jpg' : photo[2]))).getUrl();
      }
    }
    row[COL['ລິ້ງໃບຈອງ'] - 1] = SITE + 'order.html?bill=' + bill + '&t=' + token;
    sh.appendRow(row);
    SpreadsheetApp.flush();
    return Object.assign(publicOrder_(find_(bill, token)), { t: token });
  } finally {
    lock.releaseLock();
  }
}

// ---------- ນັບຜູ້ເຂົ້າຊົມເວັບ ----------
// ລວມທັງໝົດເກັບໃນ Script Properties, ລາຍວັນເກັບໃນແຖບ "ສະຖິຕິເຂົ້າເວັບ"
// ຖັນ D–F ນັບແຍກຕາມມືຖື: Android, iPhone/iPad, ອື່ນໆ (ຄອມພິວເຕີ) ເພື່ອຕັດສິນໃຈລົງ Play Store (28/11/2026)
const DEV_COLS = { android: 4, ios: 5, other: 6 };
function hit_(add, dev) {
  dev = DEV_COLS[dev] ? dev : 'other';
  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd');
  if (!add) {
    return { total: Number(props.getProperty('VISITS_TOTAL') || 0),
             today: props.getProperty('VISITS_DAY') === today ? Number(props.getProperty('VISITS_TODAY') || 0) : 0 };
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return hit_(false);
  try {
    const total = Number(props.getProperty('VISITS_TOTAL') || 0) + 1;
    const day = props.getProperty('VISITS_DAY');
    const todayN = (day === today ? Number(props.getProperty('VISITS_TODAY') || 0) : 0) + 1;
    props.setProperties({ VISITS_TOTAL: String(total), VISITS_DAY: today, VISITS_TODAY: String(todayN) });
    const ss = SpreadsheetApp.getActive();
    let sh = ss.getSheetByName(CFG.STATS_SHEET);
    if (!sh) {
      sh = ss.insertSheet(CFG.STATS_SHEET);
      sh.appendRow(['ວັນທີ', 'ຈຳນວນເຂົ້າເວັບ', 'ລວມທັງໝົດ', 'Android', 'iPhone / iPad', 'ອື່ນໆ (ຄອມພິວເຕີ)']);
      sh.setFrozenRows(1);
    }
    if (String(sh.getRange(1, 4).getValue()) !== 'Android') sh.getRange(1, 4, 1, 3).setValues([['Android', 'iPhone / iPad', 'ອື່ນໆ (ຄອມພິວເຕີ)']]);
    const last = sh.getLastRow();
    if (last > 1 && String(sh.getRange(last, 1).getDisplayValue()) === today) {
      sh.getRange(last, 2, 1, 2).setValues([[todayN, total]]);
      const c = sh.getRange(last, DEV_COLS[dev]);
      c.setValue(Number(c.getValue() || 0) + 1);
    } else {
      const row = ["'" + today, todayN, total, 0, 0, 0];
      row[DEV_COLS[dev] - 1] = 1;
      sh.appendRow(row);
    }
    return { total: total, today: todayN };
  } finally {
    lock.releaseLock();
  }
}

// ---------- ປ່ຽນສະຖານະໃນຊີດເປັນ "ໝົດເວລາໂອນ" ເອງ (24/12/2026) ----------
// ບິນ ແລະ ລາຍການຝາກ ທີ່ຍັງ "ລໍຖ້າໂອນເງິນ" ເກີນເວລາ → "ໝົດເວລາໂອນ" · ແລ່ນຢ່າງຫຼາຍ 1 ເທື່ອ / 2 ນາທີ ເວລາມີຄົນໃຊ້ແອັບ
// ລູກຄ້າຍັງແນບສະລິບຊ້າໄດ້ພາຍໃນ 24 ຊົ່ວໂມງ ຄືເກົ່າ
function expireSweep_() {
  try {
    const cache = CacheService.getScriptCache();
    if (cache.get('sweep')) return;
    cache.put('sweep', '1', 120);
    const now = Date.now();
    const os = SpreadsheetApp.getActive().getSheetByName(CFG.ORDER_SHEET);
    if (os && os.getLastRow() > 1) {
      const n = os.getLastRow() - 1, st = os.getRange(2, COL['ສະຖານະ'], n, 1).getValues(), due = os.getRange(2, COL['ໂອນກ່ອນ'], n, 1).getValues();
      st.forEach((r, i) => { if (r[0] === STATUS.WAIT_PAY && due[i][0] instanceof Date && now > due[i][0].getTime() + 5 * 60000) os.getRange(i + 2, COL['ສະຖານະ']).setValue(STATUS.EXPIRED); });
    }
    const ss = saveSheet_();
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty('SAVE_VALID') !== '2') {
      ss.getRange(2, SCOL['ສະຖານະ'], 3000, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(Object.values(SSTATUS), true).build());
      props.setProperty('SAVE_VALID', '2');
    }
    if (ss.getLastRow() > 1) {
      const n = ss.getLastRow() - 1, rows = ss.getRange(2, 1, n, SHEAD.length).getValues();
      rows.forEach((r, i) => {
        const t = r[SCOL['ເວລາ'] - 1];
        if (r[SCOL['ປະເພດ'] - 1] === STYPE.DEP && r[SCOL['ສະຖານະ'] - 1] === SSTATUS.DEP_WAIT && t instanceof Date && now - t.getTime() > SAVE.PAY_MINUTES * 60000)
          ss.getRange(i + 2, SCOL['ສະຖານະ']).setValue(SSTATUS.DEP_EXP);
      });
    }
  } catch (e) { console.warn('expireSweep_: ' + e); }
}

// ---------- ນັບເຄື່ອງທີ່ຕິດຕັ້ງແອັບ (23/12/2026) ----------
// ແອັບທີ່ເປີດຈາກໄອຄອນໜ້າຈໍ (standalone) ສົ່ງລະຫັດເຄື່ອງແບບສຸ່ມມາ 1 ເທື່ອຕໍ່ມື້ · ແຖວລະ 1 ເຄື່ອງ ໃນແຖບ "ຕິດຕັ້ງແອັບ"
const INST_SHEET = 'ຕິດຕັ້ງແອັບ';
function instSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(INST_SHEET);
  if (!sh) {
    sh = ss.insertSheet(INST_SHEET);
    sh.appendRow(['ລະຫັດເຄື່ອງ', 'ວັນທີຕິດຕັ້ງ', 'ມືຖື', 'ເປີດລ່າສຸດ', 'ຈຳນວນມື້ທີ່ເປີດ']);
    sh.setFrozenRows(1);
  }
  return sh;
}
function inst_(id, dev) {
  id = String(id || '').replace(/[^a-z0-9]/gi, '').slice(0, 32);
  if (id.length < 12) return {};
  dev = dev === 'android' ? 'Android' : dev === 'ios' ? 'iPhone / iPad' : 'ອື່ນໆ';
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return {};
  try {
    const sh = instSheet_();
    const now = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
    const n = sh.getLastRow() - 1;
    if (n > 0) {
      const hit = sh.getRange(2, 1, n, 1).createTextFinder(id).matchEntireCell(true).findNext();
      if (hit) {
        const r = hit.getRow();
        sh.getRange(r, 4, 1, 2).setValues([[now, Number(sh.getRange(r, 5).getValue() || 0) + 1]]);
        return {};
      }
    }
    sh.appendRow([id, now, dev, now, 1]);
    return {};
  } finally { lock.releaseLock(); }
}
function instStats_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(INST_SHEET);
  const out = { all: 0, today: 0, ios: 0, android: 0 };
  if (!sh || sh.getLastRow() < 2) return out;
  const today = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy');
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues().forEach(function (r) {
    if (!r[0]) return;
    out.all++;
    if (String(r[1]).indexOf(today) === 0) out.today++;
    if (r[2] === 'Android') out.android++; else if (r[2] === 'iPhone / iPad') out.ios++;
  });
  return out;
}

// ---------- ແນບສະລິບ ----------
function slip_(b) {
  const o = find_(b.bill, b.t);
  const sh = orders_();
  const status = sh.getRange(o.row, COL['ສະຖານະ']).getValue();
  if (status !== STATUS.WAIT_PAY && status !== STATUS.WAIT_CHECK && status !== STATUS.EXPIRED) throw new Error('ບິນນີ້ແນບສະລິບບໍ່ໄດ້ແລ້ວ (ສະຖານະ: ' + status + ') ຖ້າໂອນເງິນແລ້ວ ກະລຸນາສົ່ງສະລິບທາງ WhatsApp 020 9717 0747');
  const due = sh.getRange(o.row, COL['ໂອນກ່ອນ']).getValue();
  const now = new Date();
  // ແນບຊ້າໄດ້ພາຍໃນ 24 ຊົ່ວໂມງ ແອັດມິນກວດເວລາໂອນໃນສະລິບເອງ
  const late = status !== STATUS.WAIT_CHECK && now > new Date(due.getTime() + 5 * 60000);
  if (late && now > new Date(due.getTime() + CFG.LATE_SLIP_HOURS * 3600000)) {
    sh.getRange(o.row, COL['ສະຖານະ']).setValue(STATUS.EXPIRED);
    throw new Error('ບິນນີ້ໝົດເວລາແນບສະລິບແລ້ວ ຖ້າໂອນເງິນແລ້ວ ກະລຸນາສົ່ງສະລິບທາງ WhatsApp 020 9717 0747');
  }
  const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.image || ''));
  if (!m) throw new Error('ກະລຸນາແນບຮູບສະລິບ');
  const bytes = Utilities.base64Decode(m[3]);
  if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບໃຫຍ່ເກີນໄປ');
  const sh0 = slipHash_(bytes);
  slipDupCheck_(sh0, o.bill);
  limit_('slipb_' + o.bill, CFG.SLIPS_PER_BILL, 86400, 'ບິນນີ້ແນບສະລິບຫຼາຍເທື່ອແລ້ວ ກະລຸນາສົ່ງສະລິບທາງ WhatsApp 020 9717 0747');
  limit_('upl', CFG.UPLOADS_PER_HOUR, 3600, 'ລະບົບຮັບສະລິບຫຼາຍເກີນໄປ ກະລຸນາສົ່ງສະລິບທາງ WhatsApp 020 9717 0747');
  const ext = m[2] === 'jpeg' ? 'jpg' : m[2];
  const file = folder_().createFile(Utilities.newBlob(bytes, m[1], o.bill + '.' + ext));
  slipDupSave_(sh0, o.bill);
  const chk = slipCheck_(Utilities.newBlob(bytes, m[1], o.bill + '.' + ext), { id: o.bill, amount: Number(o.total) || 0, from: laoTime_(sh.getRange(o.row, COL['ເວລາສັ່ງ']).getValue()) });
  sh.getRange(o.row, COL['ຜົນກວດສະລິບ']).setValue(chk.text);
  sh.getRange(o.row, COL['ສະລິບ']).setValue(file.getUrl());
  slipCell_(sh.getRange(o.row, COL['ຮູບສະລິບ']), b.thumb, o.bill);
  stamp_(sh.getRange(o.row, COL['ເວລາແນບສະລິບ']));
  sh.getRange(o.row, COL['ສະຖານະ']).setValue(STATUS.WAIT_CHECK);
  if (late) {
    const nc = sh.getRange(o.row, COL['ໝາຍເຫດແອັດມິນ']);
    nc.setValue(('⚠️ ແນບສະລິບຫຼັງໝົດເວລາລັອກລາຄາ (' + Utilities.formatDate(now, CFG.TZ, 'dd/MM HH:mm') + ') ກວດເວລາໂອນໃນສະລິບ ' + (nc.getValue() || '')).trim());
  }
  const warn = othersWarn_(o.phone, o.bill, o.total);
  if (warn) { const nc = sh.getRange(o.row, COL['ໝາຍເຫດແອັດມິນ']); nc.setValue(((nc.getValue() || '') + ' ' + warn).trim()); }
  const auto = autoTry_('bill', sh, o.row, chk, Number(o.total) || 0, late);
  notify_(o, file.getUrl(), late, Utilities.newBlob(bytes, m[1], o.bill + '.' + ext), warn, auto ? autoChk_(chk) : chk);
  return publicOrder_(find_(o.bill, b.t));
}

// ---------- ປະຫວັດການສັ່ງຊື້ (ເບີໂທ + PIN) ----------
function history_(b) {
  const p8 = phone8_(b.phone), pin = String(b.pin || '');
  if (p8.length < 8 || !/^[0-9]{4,6}$/.test(pin)) throw new Error('ກະລຸນາໃສ່ເບີໂທ ແລະ PIN ໃຫ້ຖືກຕ້ອງ');
  const cache = CacheService.getScriptCache(), key = 'fail_' + p8;
  const fails = Number(cache.get(key) || 0);
  if (fails >= 5) throw new Error('ໃສ່ PIN ຜິດຫຼາຍເທື່ອ ກະລຸນາລໍຖ້າ 15 ນາທີ ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747');
  loginGate_();
  const h = pinHash_(p8, pin);
  const sh = orders_(), last = sh.getLastRow();
  const out = [];
  if (last > 1) {
    sh.getRange(2, 1, last - 1, HEAD.length).getValues().forEach((r, i) => {
      if (phone8_(r[COL['ເບີໂທ'] - 1]) === p8 && r[COL['pin'] - 1] === h) {
        const o = rowObj_(r, i + 2);
        out.push(Object.assign(publicOrder_(o), { t: r[COL['token'] - 1] }));
      }
    });
  }
  if (!out.length) {
    cache.put(key, String(fails + 1), 900); loginFail_();
    throw new Error('ບໍ່ພົບຄຳສັ່ງຊື້ ກວດເບີໂທ ແລະ PIN ອີກຄັ້ງ (PIN ແມ່ນລະຫັດທີ່ຕັ້ງຕອນສັ່ງຊື້)');
  }
  cache.remove(key);
  return out.reverse();
}

function phone8_(p) { return String(p || '').replace(/[^0-9]/g, '').slice(-8); }

function pinHash_(phone, pin) {
  const salt = PropertiesService.getScriptProperties().getProperty('PIN_SALT') || 'lps';
  const d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + phone8_(phone) + ':' + pin, Utilities.Charset.UTF_8);
  return d.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('');
}

// ບັນທຶກເວລາອັດຕະໂນມັດ ເມື່ອແອັດມິນປ່ຽນສະຖານະໃນຊີດ
function onEdit(e) {
  try {
    const sh = e.range.getSheet();
    if (sh.getName() === SWITCH.SHEET && e.range.getRow() === AUTO.ROW && e.range.getColumn() === 2) { autoFromSheet_(sh, e.range.getValue()); return; }
    if (sh.getName() === SWITCH.SHEET && e.range.getRow() === SELLSW.ROW && e.range.getColumn() === 2) { sellFromSheet_(sh, e.range.getValue()); return; }
    if ((sh.getName() === CFG.ORDER_SHEET || sh.getName() === SAVE.SHEET) && e.range.getRow() >= 2 && e.range.getColumn() === bcelCol_(sh)) { bcelFromSheet_(sh, e); return; }
    if (sh.getName() === SAVE.SHEET && e.range.getRow() >= 2 && e.range.getColumn() === headCol_(sh, FIX_HEAD)) { fixFromSheet_(sh, e); return; }
    if (sh.getName() === SAVE.SHEET && e.range.getColumn() === SCOL['ສະຖານະ'] && e.range.getRow() >= 2) {
      const v = e.range.getValue();
      if ((v === SSTATUS.WD_DONE || v === SSTATUS.RED_DONE) && holdSave_(sh, e)) return;
      logStatus_(e);
      if (v === SSTATUS.DEP_OK || v === SSTATUS.RED_DONE || v === SSTATUS.WD_DONE) stamp_(sh.getRange(e.range.getRow(), SCOL['ເວລາຢືນຢັນ']));
      return;
    }
    if (sh.getName() !== CFG.ORDER_SHEET || e.range.getColumn() !== COL['ສະຖານະ'] || e.range.getRow() < 2) return;
    const v = e.range.getValue();
    if (v === STATUS.SOLD && holdOrder_(sh, e)) return;
    logStatus_(e);
    const r = e.range.getRow();
    if (v === STATUS.READY) stamp_(sh.getRange(r, COL['ເວລາຢືນຢັນເງິນ']));
    if (v === STATUS.DONE) stamp_(sh.getRange(r, COL['ເວລາຮັບຄຳ']));
    if (v === STATUS.SOLD) stamp_(sh.getRange(r, COL['ເວລາຂາຍຄືນ']));
    // ຖ້າປ່ຽນສະຖານະກັບຄືນ (ເຊັ່ນ ກົດຜິດເປັນ ຮັບຄຳແລ້ວ ແລ້ວປ່ຽນກັບ) ລຶບເວລາທີ່ຄ້າງໄວ້ ບໍ່ໃຫ້ແອັບສັບສົນ (27/11/2026)
    if (v !== STATUS.DONE) sh.getRange(r, COL['ເວລາຮັບຄຳ']).clearContent();
    if (v !== STATUS.SOLD && COL['ເວລາຂາຍຄືນ']) sh.getRange(r, COL['ເວລາຂາຍຄືນ']).clearContent();
  } catch (err) {}
}

// ---------- ຊ່ອງຕິກ "✅ ກວດ BCEL ເອງ" (Toby 01/01/2027) ----------
// ຄຳສັ່ງຊື້ ຖັນ AF · ອອມຄຳ ຖັນ W (ຫາຈາກຫົວຖັນ) · ມີຊ່ອງຕິກສະເພາະລາຍການທີ່ລະບົບຢືນຢັນອັດຕະໂນມັດ
// ຕິກ = ຄືກົດ ✓ ເງິນເຂົ້າແທ້ ໃນໜ້າພະນັກງານ · ກົດ ✓ ຫຼື ປິດບັນຊີຍອດຕົງ ລະບົບຕິກໃຫ້ເອງ
const BCEL_HEAD = '✅ ກວດ BCEL ເອງ';
// ⚠️ ຄຳສັ່ງຊື້ ຖັນ AG = "💬 ແຈ້ງລູກຄ້າ WhatsApp (ຂາຍຄືນ)" ສູດ LET+ARRAYFORMULA ໃນ AG2 (ຂາຍຄືນໃຫ້ຮ້ານ + ລາຄາ > 0 → ✅ ແຈ້ງໂອນແລ້ວ) · ຢ່າຂຽນທັບ AG (Toby 01/01/2027)
function bcelCol_(sh) {
  const w = sh.getLastColumn(), h = sh.getRange(1, 1, 1, w).getValues()[0];
  const i = h.indexOf(BCEL_HEAD);
  return i >= 0 ? i + 1 : -1;
}
function bcelTick_(sh, row, on) {
  try {
    const c = bcelCol_(sh); if (c < 0) return;
    const r = sh.getRange(row, c);
    if (!r.getDataValidation()) r.insertCheckboxes();
    r.setValue(!!on);
  } catch (e) {}
}
function bcelFromSheet_(sh, e) {
  const order = sh.getName() === CFG.ORDER_SHEET, row = e.range.getRow();
  const nc = sh.getRange(row, order ? COL['ໝາຍເຫດແອັດມິນ'] : SCOL['ໝາຍເຫດແອັດມິນ']);
  const v = e.range.getValue(), when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
  if (v === true && autoPending_(nc.getValue())) nc.setValue(nc.getValue() + ' · ' + AUTO.OK + ' (ຕິກໃນຊີດ ' + when + ')');
  else if (v !== true && String(nc.getValue()).indexOf(AUTO.OK) >= 0) {
    // ເອົາຕິກອອກ ຫຼັງກວດແລ້ວ: ບໍ່ຍົກເລີກການກວດ (ກັນກົດຜິດ) · ຕິກຄືນ ແລະ ແຈ້ງ
    e.range.setValue(true);
    try { SpreadsheetApp.getActive().toast('ລາຍການນີ້ກວດ BCEL ແລ້ວ · ຖ້າເງິນບໍ່ເຂົ້າແທ້ ໃຫ້ກົດ ❌ ໃນໜ້າພະນັກງານກ່ອນກວດ ຫຼື ແຈ້ງ Claude', 'ເອົາຕິກອອກບໍ່ໄດ້', 10); } catch (x) {}
  }
}

// ---------- ລູກຄ້າໂອນບໍ່ຕົງກັບຍອດທີ່ກົດ: ປັບຍອດຕາມສະລິບ (Toby 02/01/2027) ----------
// ອອມຄຳ ຖັນ X "🔧 ໂອນບໍ່ຕົງ: ປັບຍອດຕາມສະລິບ" · ມີຊ່ອງຕິກເມື່ອລະບົບອ່ານສະລິບເຫັນຍອດບໍ່ຕົງ (ຝາກ)
// ຕິກ → ຈຳນວນເງິນ ປ່ຽນເປັນຍອດໃນສະລິບ + ໝາຍເຫດ "🔧 ປັບຍອດ A → B" → ຖັນ V ຂຶ້ນປຸ່ມ "💬 ແຈ້ງປັບຍອດ" ສົ່ງ WhatsApp ຫາລູກຄ້າ
// ຢືນຢັນເງິນເອງຫຼັງກວດ BCEL ຄືເກົ່າ · ລູກຄ້າຢາກອອມເພີ່ມ ໃຫ້ສ້າງລາຍການໃໝ່ໃນແອັບ
const FIX_HEAD = '🔧 ໂອນບໍ່ຕົງ: ປັບຍອດຕາມສະລິບ';
// ---------- ຫຼັກຖານການຮັບຄຳ (Toby 02/01/2027): ຖັນໃໝ່ "📦 ວິທີຮັບຄຳ / ທີ່ຢູ່" ຕໍ່ທ້າຍ ຄຳສັ່ງຊື້ (ຫຼັງ AG) · ລະບົບຂຽນເອງຕອນມອບຄຳ ----------
// 🏪 ຮັບທີ່ໜ້າຮ້ານ · ຜູ້ຮັບ … ຫຼື 📦 ຝາກສົ່ງຕ່າງແຂວງ · ທີ່ຢູ່ … · ຝາກກັບ/ເລກ … · ຄ່າລາຍ … · ເວລາ · ລວມບິນ → ຄົ້ນຫາໃນ Sheet ໄດ້ (Ctrl+F)
const PICK_HEAD = '📦 ວິທີຮັບຄຳ / ທີ່ຢູ່';
function pickCol_(sh) {
  let c = headCol_(sh, PICK_HEAD);
  if (c > 0) return c;
  c = sh.getLastColumn() + 1;
  if (sh.getMaxColumns() < c) sh.insertColumnsAfter(sh.getMaxColumns(), 1);
  sh.getRange(1, c).setValue(PICK_HEAD).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df')
    .setNote('ລະບົບຂຽນເອງຕອນກົດມອບຄຳໃນໜ້າພະນັກງານ: ມາຮັບທີ່ຮ້ານ ຫຼື ຝາກສົ່ງ + ທີ່ຢູ່ + ຝາກກັບ/ເລກ + ຄ່າລາຍ · ໃຊ້ຄົ້ນຫາເປັນຫຼັກຖານ');
  sh.setColumnWidth(c, 360);
  return c;
}
// ທີ່ຢູ່ຈັດສົ່ງທີ່ລູກຄ້າພິມໃນແອັບ (ຈາກໝາຍເຫດແອັດມິນ · ອັນລ່າສຸດ)
function addrOf_(note) {
  const seg = String(note || '').split(' | ').reverse();
  for (const s of seg) {
    let m = /📍 ທີ່ຢູ່ຈັດສົ່ງ: (.+?)(?: \(\d\d\/\d\d\/\d{4}[^)]*\))?$/.exec(s); if (m) return m[1].trim();
    m = /📦 ຂໍສົ່ງພັດສະດຸ .* · ໝາຍເຫດ: (.+)$/.exec(s); if (m) return m[1].trim();
  }
  return '';
}
function headCol_(sh, head) { const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]; const i = h.indexOf(head); return i >= 0 ? i + 1 : -1; }
function fixAmt_(text) { const m = /ຍອດໃນສະລິບ ([\d,]+) ບໍ່ຕົງ/.exec(String(text || '')); return m ? Number(m[1].replace(/,/g, '')) : 0; }
function fixTick_(sh, row) {
  try { const c = headCol_(sh, FIX_HEAD); if (c < 0) return; const r = sh.getRange(row, c); if (!r.getDataValidation()) r.insertCheckboxes(); r.setValue(false); } catch (e) {}
}
function fixFromSheet_(sh, e) {
  if (e.range.getValue() !== true) return;
  const row = e.range.getRow(), g = h => sh.getRange(row, SCOL[h]).getValue();
  const nc = sh.getRange(row, SCOL['ໝາຍເຫດແອັດມິນ']), note = String(nc.getValue() || '');
  const amt = fixAmt_(g('ຜົນກວດສະລິບ')), old = Number(g('ຈຳນວນເງິນ (ກີບ)')) || 0, st = String(g('ສະຖານະ'));
  const toast = (m, t) => { try { SpreadsheetApp.getActive().toast(m, t, 10); } catch (x) {} };
  if (note.indexOf('🔧 ປັບຍອດ') >= 0) { toast('ລາຍການນີ້ປັບຍອດແລ້ວ', 'ປັບແລ້ວ'); return; }
  if (String(g('ປະເພດ')) !== STYPE.DEP || !amt || amt === old || [SSTATUS.DEP_WAIT, SSTATUS.DEP_CHECK].indexOf(st) < 0) {
    e.range.setValue(false); toast('ປັບໄດ້ສະເພາະ "ຝາກ" ທີ່ລະບົບອ່ານເຫັນຍອດໃນສະລິບບໍ່ຕົງ ແລະ ຍັງບໍ່ໄດ້ຢືນຢັນ', 'ປັບຍອດບໍ່ໄດ້'); return;
  }
  sh.getRange(row, SCOL['ຈຳນວນເງິນ (ກີບ)']).setValue(amt);
  const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
  nc.setValue((note ? note + ' | ' : '') + '🔧 ປັບຍອດ ' + kipTxt_(old) + ' → ' + kipTxt_(amt) + ' ຕາມສະລິບ (' + when + ') · ກວດ BCEL ແລ້ວຈຶ່ງຢືນຢັນ');
  toast('ຈຳນວນເງິນປ່ຽນເປັນ ' + kipTxt_(amt) + ' ແລ້ວ · ກົດ 💬 ແຈ້ງປັບຍອດ ໃນຖັນ V ເພື່ອແຈ້ງລູກຄ້າ', '🔧 ປັບຍອດແລ້ວ');
}

// ---------- ບລັອກເງິນອອກ ຖ້າເງິນເຂົ້າຍັງບໍ່ໄດ້ກວດ BCEL (Toby 01/01/2027) ----------
// ລະບົບຢືນຢັນອັດຕະໂນມັດອ່ານແຕ່ສະລິບ · ສະລິບປອມ + ຂໍຂາຍຄືນ/ຖອນ ມື້ດຽວກັນ = ຮ້ານເສຍເງິນແທ້
// ປ່ຽນສະຖານະເປັນ ຂາຍຄືນ / ຖອນແລ້ວ / ແລກຄຳແລ້ວ ບໍ່ໄດ້ ຈົນກວ່າຈະກວດ BCEL (ກົດ ✓ ໃນໜ້າພະນັກງານ ຫຼື ປິດບັນຊີແລ້ວຍອດຕົງ)
const HOLD = { MSG: '⛔ ຍັງບໍ່ໄດ້ກວດ BCEL: ກົດ ✓ ເງິນເຂົ້າແທ້ ໃນໜ້າພະນັກງານ (ແຖບ ເງິນເຂົ້າ) ກ່ອນ ແລ້ວຈຶ່ງປ່ຽນສະຖານະ' };
function holdBack_(e, sh, noteCol, fallback) {
  e.range.setValue(e.oldValue === undefined || e.oldValue === '' ? fallback : e.oldValue);
  const nc = sh.getRange(e.range.getRow(), noteCol);
  const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM HH:mm');
  nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + HOLD.MSG + ' (' + when + ')');
  try { SpreadsheetApp.getActive().toast(HOLD.MSG, '⛔ ປ່ຽນສະຖານະບໍ່ໄດ້', 10); } catch (x) {}
  return true;
}
function holdOrder_(sh, e) {
  const note = sh.getRange(e.range.getRow(), COL['ໝາຍເຫດແອັດມິນ']).getValue();
  return autoPending_(note) ? holdBack_(e, sh, COL['ໝາຍເຫດແອັດມິນ'], STATUS.READY) : false;
}
function holdSave_(sh, e) {
  const p8 = phone8_(sh.getRange(e.range.getRow(), SCOL['ເບີໂທ']).getValue());
  const bad = saveRows_().some(x => x.type === STYPE.DEP && x.status === SSTATUS.DEP_OK && phone8_(x.phone) === p8 && autoPending_(x.note));
  return bad ? holdBack_(e, sh, SCOL['ໝາຍເຫດແອັດມິນ'], e.range.getValue() === SSTATUS.RED_DONE ? SSTATUS.RED_WAIT : SSTATUS.WD_WAIT) : false;
}

// ບັນທຶກເວລາ ວັນ/ເດືອນ/ປີ ຊົ່ວໂມງ:ນາທີ:ວິນາທີ
function stamp_(range) {
  range.setValue(new Date()).setNumberFormat('dd/mm/yyyy hh:mm:ss');
}

// ບັນທຶກທຸກຄັ້ງທີ່ປ່ຽນສະຖານະ ໄວ້ໃນ Note ຂອງຊ່ອງສະຖານະ (ເອົາເມົາໄປວາງເທິງຊ່ອງເພື່ອເບິ່ງ)
// ເວລາລະອຽດຮອດວິນາທີ ໃຊ້ທຽບກັບກ້ອງວົງຈອນປິດ. ອີເມວຜູ້ກົດ ສະແດງເມື່ອ Google ສົ່ງມາໃຫ້ເທົ່ານັ້ນ.
function logStatus_(e) {
  try {
    const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm:ss');
    let who = '';
    try { who = (e.user && e.user.getEmail && e.user.getEmail()) || Session.getActiveUser().getEmail() || ''; } catch (x) {}
    const from = (e.oldValue === undefined || e.oldValue === '') ? '—' : e.oldValue;
    const line = when + '  ' + from + ' → ' + e.range.getValue() + (who ? '  (' + who + ')' : '');
    const old = e.range.getNote();
    e.range.setNote(old ? old + '\n' + line : line);
  } catch (err) {}
}

// ---------- ແຈ້ງເຕືອນເມື່ອມີການເຂົ້າສູ່ລະບົບຈາກເຄື່ອງໃໝ່ ----------
// ແອັບ/ເວັບ ສົ່ງລະຫັດເຄື່ອງແບບສຸ່ມ (dev) ມາພ້ອມ profile. ຖ້າເປັນເຄື່ອງໃໝ່ຂອງເບີນີ້
// ເຄື່ອງອື່ນທີ່ເຄີຍເຂົ້າຈະເຫັນແຈ້ງເຕືອນໃນເທື່ອຕໍ່ໄປທີ່ເປີດແອັບ. ເກັບໃນ Script properties (ນ້ອຍ ແລະ ໄວ)
function deviceSeen_(p8, dev, devName) {
  dev = String(dev || '').replace(/[^\w-]/g, '').slice(0, 40);
  if (!dev) return [];
  const props = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return [];
  try {
    const now = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
    let list = JSON.parse(props.getProperty('dev_' + p8) || '[]');
    let alerts = JSON.parse(props.getProperty('alrt_' + p8) || '[]');
    const hit = list.find(d => d.id === dev);
    if (hit) hit.last = now;
    else {
      const label = clean_(devName, 30) || 'ເຄື່ອງອື່ນ';
      list.forEach(d => alerts.push({ to: d.id, when: now, label: label }));
      list.push({ id: dev, label: label, first: now, last: now });
      list = list.slice(-5);
    }
    const mine = alerts.filter(a => a.to === dev);
    alerts = alerts.filter(a => a.to !== dev && list.some(d => d.id === a.to)).slice(-10);
    props.setProperty('dev_' + p8, JSON.stringify(list));
    if (alerts.length) props.setProperty('alrt_' + p8, JSON.stringify(alerts)); else props.deleteProperty('alrt_' + p8);
    return mine.map(a => ({ when: a.when, label: a.label }));
  } finally { lock.releaseLock(); }
}

// ---------- ລືມ PIN: ຢືນຢັນຕົວຕົນຜ່ານ WhatsApp ແລ້ວແອັດມິນກົດອະນຸມັດໃນໜ້າພະນັກງານ ----------
// 1) ລູກຄ້າກົດ ລືມ PIN → ໄດ້ລະຫັດຢືນຢັນ (LPS-xxxx) ແລະ ກະແຈລັບທີ່ເກັບໄວ້ໃນເຄື່ອງ
// 2) ລູກຄ້າສົ່ງລະຫັດນັ້ນທາງ WhatsApp ຈາກເບີທີ່ສະໝັກ ມາຫາເບີຮ້ານ
// 3) ແອັດມິນກວດວ່າເບີ WhatsApp ກົງກັບບັນຊີ ແລະ ລະຫັດກົງກັນ → ກົດອະນຸມັດ (staff.html)
// 4) ເຄື່ອງຂອງລູກຄ້າ (ທີ່ມີກະແຈລັບ) ຕັ້ງ PIN ໃໝ່ໄດ້ ພາຍໃນ 15 ນາທີ · ໃຊ້ໄດ້ເທື່ອດຽວ
const RESET = { MIN: 15, SHEET: 'ປະຫວັດຕັ້ງ PIN ໃໝ່' };
function sha_(x) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(x), Utilities.Charset.UTF_8)
    .map(v => ('0' + (v & 255).toString(16)).slice(-2)).join('');
}
function resetLog_(row) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(RESET.SHEET);
  if (!sh) {
    sh = ss.insertSheet(RESET.SHEET);
    sh.getRange(1, 1, 1, 6).setValues([['ເວລາ', 'ເບີໂທ', 'ຊື່', 'ລະຫັດຢືນຢັນ', 'ເຫດການ', 'ພະນັກງານ']]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
    sh.setFrozenRows(1);
  }
  sh.appendRow([new Date()].concat(row.map(v => typeof v === 'string' ? "'" + v.replace(/^[=+\-@]/, '') : v)));
}
function accountOf_(p8) {
  const sh = orders_(), last = sh.getLastRow();
  let name = '', phone = '', n = 0;
  if (last > 1) sh.getRange(2, 1, last - 1, HEAD.length).getValues().forEach(r => {
    if (phone8_(r[COL['ເບີໂທ'] - 1]) === p8) { n++; name = r[COL['ຊື່ລູກຄ້າ'] - 1] || name; phone = String(r[COL['ເບີໂທ'] - 1]).replace(/^'/, ''); }
  });
  saveRows_().forEach(t => { if (phone8_(t.phone) === p8) { n++; name = t.name || name; phone = t.phone || phone; } });
  const m = memberOf_(p8);
  if (m) { n++; name = m.name || name; phone = phone || m.phone; }
  return { name: name, phone: phone, n: n };
}
function resetGet_(rid) {
  rid = String(rid || '').replace(/[^\w-]/g, '');
  const raw = rid && PropertiesService.getScriptProperties().getProperty('rst_' + rid);
  return raw ? Object.assign(JSON.parse(raw), { rid: rid }) : null;
}
function resetPut_(r) { PropertiesService.getScriptProperties().setProperty('rst_' + r.rid, JSON.stringify(r)); }
function resetDel_(rid) { PropertiesService.getScriptProperties().deleteProperty('rst_' + rid); }
function resetAlive_(r) {
  const base = r.status === 'approved' ? r.approvedAt : r.created;
  return Date.now() - base < RESET.MIN * 60000;
}

function resetStart_(b) {
  const p8 = phone8_(b.phone);
  if (p8.length < 8) throw new Error('ກະລຸນາໃສ່ເບີໂທໃຫ້ຖືກຕ້ອງ');
  limit_('rst_' + p8, 3, 3600, 'ຂໍຕັ້ງ PIN ໃໝ່ຫຼາຍເທື່ອແລ້ວ ກະລຸນາລໍຖ້າ 1 ຊົ່ວໂມງ ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747');
  limit_('rst_all', 40, 3600);
  // ເບີທີ່ຍັງບໍ່ເຄີຍສະໝັກ: ບໍ່ສ້າງຄຳຂໍ ບໍ່ແຈ້ງແອັດມິນ ໃຫ້ລູກຄ້າໄປສະໝັກສະມາຊິກແທນ (23/12/2026)
  if (!accountOf_(p8).n) throw new Error('NO_ACCOUNT: ເບີນີ້ຍັງບໍ່ໄດ້ສະໝັກສະມາຊິກ ບໍ່ຕ້ອງຂໍ PIN ໃໝ່ ກະລຸນາກົດ "ສະໝັກສະມາຊິກໃໝ່" ແລ້ວຕັ້ງ PIN ໄດ້ເລີຍ');
  const rid = Utilities.getUuid().replace(/-/g, '');
  const secret = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  const code = 'LPS-' + String(Math.floor(1000 + Math.random() * 9000));
  resetPut_({ rid: rid, p8: p8, code: code, sh: sha_(secret), status: 'wait', created: Date.now(), dev: String(b.devName || '').slice(0, 30) });
  const acc = accountOf_(p8);
  resetLog_([acc.phone || p8, acc.name, code, acc.n ? 'ຂໍຕັ້ງ PIN ໃໝ່' : 'ຂໍຕັ້ງ PIN ໃໝ່ (ບໍ່ພົບບັນຊີ)', '']);
  const rmsg = '🔑 ມີຄຳຂໍຕັ້ງ PIN ໃໝ່ ' + code + '\nກວດ ແລະ ອະນຸມັດໃນ litpasong.com/staff.html';
  whatsapp_(rmsg);
  mailAdmin_('🔑 ຄຳຂໍຕັ້ງ PIN ໃໝ່ ' + code, rmsg + '\n\nເບີ: ' + (acc.phone || p8) + (acc.name ? '\nຊື່: ' + acc.name : '') +
    '\nໃຫ້ໂທຫາລູກຄ້າເບີນີ້ ຖາມລະຫັດ ' + code + ' ໃຫ້ຕົງກັນກ່ອນອະນຸມັດ');
  return { rid: rid, secret: secret, code: code, minutes: RESET.MIN };
}

function resetStatus_(b) {
  const r = resetGet_(b.rid);
  if (!r || r.sh !== sha_(b.secret)) return { status: 'gone' };
  if (!resetAlive_(r)) { resetDel_(r.rid); return { status: 'expired' }; }
  return { status: r.status };
}

function resetFinish_(b) {
  const r = resetGet_(b.rid);
  if (!r || r.sh !== sha_(b.secret)) throw new Error('ຄຳຂໍນີ້ໝົດອາຍຸແລ້ວ ກະລຸນາເລີ່ມໃໝ່');
  if (!resetAlive_(r)) { resetDel_(r.rid); throw new Error('ໝົດເວລາ 15 ນາທີແລ້ວ ກະລຸນາເລີ່ມໃໝ່'); }
  if (r.status !== 'approved') throw new Error('ແອັດມິນຍັງບໍ່ໄດ້ອະນຸມັດ');
  const pin = String(b.pin || '');
  if (!/^[0-9]{6}$/.test(pin)) throw new Error('PIN ຕ້ອງເປັນຕົວເລກ 6 ໂຕ');
  const acc = accountOf_(r.p8);
  if (weakPin_(pin, acc.phone || r.p8, '')) throw new Error('PIN ນີ້ເດົາງ່າຍເກີນໄປ (ເລກຊ້ຳ ເລກລຽງ ຫຼື ທ້າຍເບີໂທ) ກະລຸນາຕັ້ງໃໝ່');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const h = pinHash_(r.p8, pin);
    [[orders_(), COL['ເບີໂທ'], COL['pin'], HEAD.length], [saveSheet_(), SCOL['ເບີໂທ'], SCOL['pin'], SHEAD.length], [memberSheet_(), 3, 4, MHEAD.length]].forEach(([sh, pc, hc, w]) => {
      const last = sh.getLastRow();
      if (last < 2) return;
      const phones = sh.getRange(2, pc, last - 1, 1).getValues();
      const pins = sh.getRange(2, hc, last - 1, 1).getValues();
      let changed = false;
      phones.forEach((v, i) => { if (phone8_(v[0]) === r.p8) { pins[i][0] = h; changed = true; } });
      if (changed) sh.getRange(2, hc, last - 1, 1).setValues(pins);
    });
    resetDel_(r.rid);
    CacheService.getScriptCache().remove('fail_' + r.p8);
    // PIN ປ່ຽນແລ້ວ: ເຄື່ອງເກົ່າທີ່ຈື່ PIN ເກົ່າເຂົ້າບໍ່ໄດ້ອີກ ເລີ່ມລາຍການເຄື່ອງໃໝ່
    const props = PropertiesService.getScriptProperties();
    props.deleteProperty('dev_' + r.p8); props.deleteProperty('alrt_' + r.p8);
  } finally { lock.releaseLock(); }
  resetLog_([acc.phone || r.p8, acc.name, r.code, 'ຕັ້ງ PIN ໃໝ່ສຳເລັດ', r.by || '']);
  return { phone: acc.phone || r.p8, name: acc.name };
}

function staffResets_(b) {
  const staff = staffAuth_(b.pin);
  const props = PropertiesService.getScriptProperties().getProperties();
  const list = [];
  Object.keys(props).filter(k => k.indexOf('rst_') === 0).forEach(k => {
    const r = Object.assign(JSON.parse(props[k]), { rid: k.slice(4) });
    if (!resetAlive_(r)) { resetDel_(r.rid); return; }
    const acc = accountOf_(r.p8);
    list.push({ rid: r.rid, code: r.code, status: r.status, phone: acc.phone || ('…' + r.p8), name: acc.name, found: acc.n > 0,
      at: Utilities.formatDate(new Date(r.created), CFG.TZ, 'HH:mm'), left: Math.max(0, Math.round((RESET.MIN * 60000 - (Date.now() - (r.status === 'approved' ? r.approvedAt : r.created))) / 60000)), dev: r.dev || '' });
  });
  list.sort((a, b) => a.at < b.at ? 1 : -1);
  return { staff: staff, resets: list };
}

function staffResetApprove_(b) {
  const staff = staffAuth_(b.pin);
  const r = resetGet_(b.rid);
  if (!r || !resetAlive_(r)) throw new Error('ຄຳຂໍນີ້ໝົດອາຍຸແລ້ວ ໃຫ້ລູກຄ້າກົດ ລືມ PIN ໃໝ່');
  if (r.status === 'approved') return staffResets_(b);
  const acc = accountOf_(r.p8);
  if (!acc.n) throw new Error('ບໍ່ພົບບັນຊີຂອງເບີນີ້ ອະນຸມັດບໍ່ໄດ້');
  r.status = 'approved'; r.approvedAt = Date.now(); r.by = staff;
  resetPut_(r);
  resetLog_([acc.phone, acc.name, r.code, 'ອະນຸມັດ', staff]);
  return staffResets_(b);
}

// ---------- ໜ້າພະນັກງານ: ສະແກນ QR ໃບຈອງ ແລ້ວກົດ ມອບຄຳແລ້ວ (staff.html) ----------
// ຕັ້ງລະຫັດພະນັກງານໃນ Project Settings → Script properties ຊື່ STAFF_PINS
// ຮູບແບບ: ຊື່:ລະຫັດ ຄັ່ນດ້ວຍຈຸດ , ເຊັ່ນ  ໂຕບີ້:482915,ແກ້ວ:730264  (ລະຫັດ 6 ໂຕເລກ ຕ່າງກັນທຸກຄົນ)
function staffAuth_(pin) {
  pin = String(pin || '').trim();
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('staff_fail') || 0);
  if (fails >= 10) throw new Error('ໃສ່ລະຫັດພະນັກງານຜິດຫຼາຍເທື່ອ ລໍຖ້າ 15 ນາທີ');
  const raw = PropertiesService.getScriptProperties().getProperty('STAFF_PINS') || '';
  if (!raw) throw new Error('ຍັງບໍ່ໄດ້ຕັ້ງລະຫັດພະນັກງານ (Script properties ຊື່ STAFF_PINS)');
  const hit = raw.split(',').map(x => x.split(':')).find(x => x.length === 2 && x[1].trim() && x[1].trim() === pin);
  if (!/^[0-9]{4,8}$/.test(pin) || !hit) { cache.put('staff_fail', String(fails + 1), 900); throw new Error('ລະຫັດພະນັກງານບໍ່ຖືກຕ້ອງ'); }
  return hit[0].trim();
}

function staffFind_(bill) {
  bill = String(bill || '').trim().toUpperCase();
  const m = /LPS-\d{8}-\d{4}/.exec(bill);
  if (!m) throw new Error('ເລກບິນບໍ່ຖືກຕ້ອງ (ຕົວຢ່າງ LPS-20261128-0001)');
  const sh = orders_(), last = sh.getLastRow();
  if (last > 1) {
    const vals = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
    for (let i = vals.length - 1; i >= 0; i--) if (vals[i][COL['ເລກບິນ'] - 1] === m[0]) return { sh: sh, r: vals[i], row: i + 2 };
  }
  throw new Error('ບໍ່ພົບບິນ ' + m[0]);
}

function staffView_(f) {
  const r = f.r, g = h => (COL[h] ? r[COL[h] - 1] : '');
  const fmt = d => (d instanceof Date) ? Utilities.formatDate(d, CFG.TZ, 'dd/MM/yyyy HH:mm') : String(d || '');
  const dob = g('ວັນເດືອນປີເກີດ');
  const photo = faceUrl_(phone8_(g('ເບີໂທ'))) || String(g('ຮູບລູກຄ້າ') || '');
  const pid = (/\/d\/([\w-]+)/.exec(photo) || /id=([\w-]+)/.exec(photo) || [])[1] || '';
  let photoData = '';
  if (pid) { try { const b = DriveApp.getFileById(pid).getBlob(); photoData = 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()); } catch (e) {} }
  return {
    bill: g('ເລກບິນ'), status: g('ສະຖານະ'), name: g('ຊື່ລູກຄ້າ'), phone: String(g('ເບີໂທ')).replace(/^'/, ''),
    dob: (dob instanceof Date) ? Utilities.formatDate(dob, CFG.TZ, 'dd/MM/yyyy') : String(dob || ''),
    address: [g('ບ້ານ'), g('ເມືອງ'), g('ແຂວງ')].filter(String).join(', '),
    item: g('ລາຍການ'), qty: g('ຈຳນວນ'), grams: g('ນ້ຳໜັກ (g)'), total: Number(g('ຍອດໂອນ (ກີບ)')) || 0,
    created: fmt(g('ເວລາສັ່ງ')), slipAt: fmt(g('ເວລາແນບສະລິບ')), paidAt: fmt(g('ເວລາຢືນຢັນເງິນ')), doneAt: fmt(g('ເວລາຮັບຄຳ')), appt: String(g('ນັດມາຮັບ') || ''),
    note: String(g('ໝາຍເຫດແອັດມິນ') || ''), jewelry: String(g('ລາຍການ')).indexOf('ຮູບປະພັນ') >= 0, photo: photoData,
    autoPending: autoPending_(g('ໝາຍເຫດແອັດມິນ')),
    proxy: proxyGet_(g('ເລກບິນ')),
    lai: laiOf_(g('ໝາຍເຫດແອັດມິນ')),
    shipAddr: addrOf_(g('ໝາຍເຫດແອັດມິນ')),
  };
}

function staffLookup_(b) {
  const staff = staffAuth_(b.pin);
  if (!b.bill) return { staff: staff };
  const o = staffView_(staffFind_(b.bill));
  o.qr = qrState_(o.bill, b.tok);
  return { staff: staff, order: o };
}

function staffPickup_(b, opt) {
  opt = opt || {};  // opt ມາຈາກ staffPickupGroup_ ເທົ່ານັ້ນ (ບໍ່ແມ່ນຈາກລູກຄ້າ)
  const staff = staffAuth_(b.pin);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const f = staffFind_(b.bill);
    const cell = f.sh.getRange(f.row, COL['ສະຖານະ']);
    const now = String(cell.getValue());
    if (now === STATUS.DONE) throw new Error('ບິນນີ້ມອບຄຳໄປແລ້ວ ຫ້າມມອບຊ້ຳ');
    if (now !== STATUS.READY) throw new Error('ບິນນີ້ຍັງມອບຄຳບໍ່ໄດ້ ສະຖານະ: ' + now);
    // ກວດຄົນຮັບ (Toby 01/01/2027): ໃບໜ້າ/ບັດ ທຸກເທື່ອ · QR ຕ້ອງສົດຈາກແອັບ ຫຼື ພະນັກງານຢືນຢັນເອງ · ຜູ້ຮັບແທນທີ່ແຈ້ງໄວ້ ບໍ່ຕ້ອງໃຊ້ QR
    const bill0 = f.r[COL['ເລກບິນ'] - 1], proxy = proxyGet_(bill0), age = qrAge_(bill0, b.tok);
    const qrFresh = opt.groupFresh || (age >= -2 && age <= QRSEC.KEEP);
    // 📦 ສົ່ງພັດສະດຸ (Toby 02/01/2027): ລູກຄ້າບໍ່ໄດ້ມາເອງ · ແທນການກວດໜ້າ/QR ຕ້ອງຢືນຢັນວ່າລູກຄ້າຂໍທາງ WhatsApp ຈາກເບີທີ່ສະໝັກ ແລະ ໂອນຄ່າລາຍແລ້ວ
    const ship = !!b.ship || !!opt.ship;
    if (ship && !b.shipOk && !opt.trusted) throw new Error('📦 ຕິກຢືນຢັນກ່ອນ: ລູກຄ້າຂໍສົ່ງພັດສະດຸທາງ WhatsApp ຈາກເບີທີ່ສະໝັກ ແລະ ໂອນຄ່າລາຍແລ້ວ');
    if (!ship && !b.faceOk && !opt.trusted) throw new Error(proxy ? 'ກວດບັດປະຈຳຕົວຂອງຜູ້ຮັບແທນ ' + proxy.name + ' ກ່ອນມອບຄຳ' : 'ກວດໃບໜ້າກັບຮູບໃນແອັບ (ຫຼື ບັດປະຈຳຕົວ) ກ່ອນມອບຄຳ · ຖ້າໜ້ານີ້ບໍ່ມີຊ່ອງກວດ ໃຫ້ໂຫຼດໜ້າໃໝ່');
    if (!ship && !proxy && !qrFresh && !b.qrOk) throw new Error('QR ບໍ່ແມ່ນຈາກແອັບສົດ (ອາດເປັນຮູບແຄັບ ຫຼື ສົ່ງຕໍ່) · ໃຫ້ລູກຄ້າເປີດແອັບແລ້ວສະແກນໃໝ່ ຫຼື ຢືນຢັນກັບເຈົ້າຂອງບິນກ່ອນ');
    const lai = opt.noLai ? 0 : Math.round(Number(String(b.lai || '').replace(/[^0-9]/g, '')) || 0), trk = String(b.track || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const reg = ['ບ້ານ', 'ເມືອງ', 'ແຂວງ'].map(h => String(f.r[COL[h] - 1] || '').trim()).filter(Boolean);
    const addr = String(b.addr || '').replace(/\s+/g, ' ').trim().slice(0, 200) || (reg.length ? 'ບ້ານ' + reg[0] + (reg[1] ? ' ເມືອງ' + reg[1] : '') + (reg[2] ? ' ແຂວງ' + reg[2] : '') + ' (ທີ່ຢູ່ຕອນສະໝັກ)' : '');
    const who = ship ? '📦 ສົ່ງພັດສະດຸ' + (trk ? ' ເລກ ' + trk : '') + (lai ? ' · ຄ່າລາຍ ໂອນ ' + kipTxt_(lai) + ' ກີບ' : '') : opt.trusted ? '🏪 QR ລວມບິນ (ເຈົ້າຂອງສ້າງດ້ວຍ PIN)' : (proxy ? 'ຮັບແທນໂດຍ ' + proxy.name + (proxy.phone ? ' ' + proxy.phone : '') + ' (ກວດບັດ)' : 'ກວດໃບໜ້າແລ້ວ') + (proxy ? '' : qrFresh ? ' · QR ສົດ' : ' · QR ບໍ່ສົດ ພະນັກງານຢືນຢັນ');
    const nc0 = f.sh.getRange(f.row, COL['ໝາຍເຫດແອັດມິນ']);
    if (autoPending_(nc0.getValue())) {
      if (!b.bcelOk) throw new Error('ບິນນີ້ລະບົບຢືນຢັນເງິນອັດຕະໂນມັດ · ເປີດ BCEL One ກວດວ່າເງິນເຂົ້າແທ້ກ່ອນມອບຄຳ');
      nc0.setValue(nc0.getValue() + ' · ' + AUTO.OK + ' (ຕອນມອບຄຳ ' + staff + ')');
      bcelTick_(f.sh, f.row, true);
    }
    cell.setValue(STATUS.DONE);
    stamp_(f.sh.getRange(f.row, COL['ເວລາຮັບຄຳ']));
    const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm:ss');
    const old = cell.getNote();
    cell.setNote((old ? old + '\n' : '') + when + '  ' + now + ' → ' + STATUS.DONE + '  (ໜ້າພະນັກງານ: ' + staff + ')');
    const nc = f.sh.getRange(f.row, COL['ໝາຍເຫດແອັດມິນ']);
    nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + 'ມອບຄຳໂດຍ ' + staff + ' ' + when + ' · ' + who);
    // ຫຼັກຖານໃນຖັນ "📦 ວິທີຮັບຄຳ / ທີ່ຢູ່"
    const grp = opt.group && opt.group.length > 1 ? ' · ລວມບິນ ' + opt.group.join(', ') : '';
    const pick = ship
      ? '📦 ຝາກສົ່ງຕ່າງແຂວງ · ' + f.r[COL['ຊື່ລູກຄ້າ'] - 1] + ' · ທີ່ຢູ່: ' + (addr || '(ບໍ່ໄດ້ໃສ່)') + (trk ? ' · ຝາກກັບ/ເລກ: ' + trk : '')
        + (lai ? ' · ຄ່າລາຍ ' + kipTxt_(lai) + ' ກີບ' : opt.noLai ? ' · ຄ່າລາຍລວມຢູ່ບິນ ' + opt.group[0] : '') + ' · ' + when + grp
      : '🏪 ຮັບທີ່ໜ້າຮ້ານ · ຜູ້ຮັບ: ' + (proxy ? proxy.name + (proxy.phone ? ' ' + proxy.phone : '') + ' (ຮັບແທນ)' : f.r[COL['ຊື່ລູກຄ້າ'] - 1] + ' (ເຈົ້າຂອງບິນ)')
        + (lai ? ' · ຄ່າລາຍ ' + kipTxt_(lai) + ' ກີບ' : '') + ' · ' + when + grp;
    try { f.sh.getRange(f.row, pickCol_(f.sh)).setValue(pick); } catch (e) { console.warn('pickCol_', e); }
    SpreadsheetApp.flush();
    const dmsg = '✅ ມອບຄຳແລ້ວ: ' + f.r[COL['ເລກບິນ'] - 1] + '\nໂດຍ ' + staff + ' ' + when + '\n' + pick;
    whatsapp_(dmsg);
    mailAdmin_('✅ ມອບຄຳແລ້ວ ' + f.r[COL['ເລກບິນ'] - 1], dmsg);
    return { staff: staff, order: staffView_(staffFind_(b.bill)) };
  } finally { lock.releaseLock(); }
}

// ---------- ຄວາມປອດໄພ QR ຮັບຄຳ ແລະ ຜູ້ຮັບແທນ (Toby 01/01/2027) ----------
// QR ໃນແອັບປ່ຽນທຸກນາທີ: "<ນາທີ>.<ລາຍເຊັນ>" · ລາຍເຊັນ = sha256(qrKey|ນາທີ) · qrKey ໃຫ້ສະເພາະເຈົ້າຂອງບິນທີ່ໃສ່ PIN ຖືກ
// ຮູບແຄັບ ຫຼື QR ທີ່ສົ່ງຕໍ່ ຈະເກົ່າເກີນ 2 ນາທີ → ໜ້າພະນັກງານເຕືອນ · ເກັບລັບໄວ້ທີ່ script property QR_SECRET (ສ້າງເອງເທື່ອທຳອິດ)
// ຜູ້ຮັບແທນ: script property PROXY_<ເລກບິນ> = {name, phone, by, at}
const QRSEC = { PROP: 'QR_SECRET', STEP: 60000, FRESH: 2, KEEP: 20 };
function hex_(bytes) { return bytes.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join(''); }
function qrSecret_() {
  const P = PropertiesService.getScriptProperties();
  let s = P.getProperty(QRSEC.PROP);
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); P.setProperty(QRSEC.PROP, s); }
  return s;
}
function qrKey_(bill) { return hex_(Utilities.computeHmacSha256Signature('qr|' + bill, qrSecret_())).slice(0, 32); }
function qrSig_(bill, m) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, qrKey_(bill) + '|' + m, Utilities.Charset.UTF_8)).slice(0, 12); }
// ອາຍຸ QR ເປັນນາທີ · -99 = ບໍ່ມີ ຫຼື ປອມ
function qrAge_(bill, tok) {
  const m = /^(\d{6,})\.([0-9a-f]{12})$/.exec(String(tok || ''));
  if (!m || qrSig_(bill, Number(m[1])) !== m[2]) return -99;
  return Math.floor(Date.now() / QRSEC.STEP) - Number(m[1]);
}
function qrState_(bill, tok) {
  if (!tok) return { state: 'none' };
  const a = qrAge_(bill, tok);
  if (a === -99) return { state: 'bad' };
  return { state: a >= -2 && a <= QRSEC.FRESH ? 'ok' : 'old', age: a };
}
function proxyGet_(bill) {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('PROXY_' + bill) || 'null'); } catch (e) { return null; }
}
function proxySet_(bill, name, phone, by) {
  const P = PropertiesService.getScriptProperties();
  name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  phone = String(phone || '').replace(/[^0-9]/g, '').slice(0, 13);
  if (!name) { P.deleteProperty('PROXY_' + bill); return null; }
  const p = { name: name, phone: phone, by: by, at: Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm') };
  P.setProperty('PROXY_' + bill, JSON.stringify(p));
  return p;
}
// ຂໍ້ມູນເພີ່ມສຳລັບເຈົ້າຂອງບິນ (ໃສ່ PIN ຖືກແລ້ວເທົ່ານັ້ນ)
function ownerOrder_(order) {
  const p = proxyGet_(order.bill);
  return Object.assign({}, order, { qrKey: qrKey_(order.bill), proxy: p ? { name: p.name, phone: p.phone, at: p.at } : null });
}
function proxyNote_(bill, text) {
  try { const f = staffFind_(bill), nc = f.sh.getRange(f.row, COL['ໝາຍເຫດແອັດມິນ']); nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + text); } catch (e) { console.warn('proxyNote_', e); }
}
function proxyCheck_(status) {
  if ([STATUS.DONE, STATUS.SOLD, STATUS.CANCEL, STATUS.EXPIRED].indexOf(status) >= 0) throw new Error('ບິນນີ້ປ່ຽນຜູ້ຮັບແທນບໍ່ໄດ້ແລ້ວ');
}
// ລູກຄ້າແຈ້ງຜູ້ຮັບແທນເອງໃນແອັບ (ຕ້ອງໃສ່ PIN)
function orderProxy_(b) {
  const o = find_(b.bill, b.t);
  viewPin_('o' + o.bill, o.phone, o.pin, b.pin);
  proxyCheck_(o.status);
  const p = proxySet_(o.bill, b.name, b.phone, 'ເຈົ້າຂອງບິນ (ແອັບ)');
  proxyNote_(o.bill, p ? '👥 ຜູ້ຮັບແທນ: ' + p.name + (p.phone ? ' ' + p.phone : '') + ' (ແຈ້ງໃນແອັບ ' + p.at + ')' : '👥 ຍົກເລີກຜູ້ຮັບແທນ (ແອັບ)');
  SpreadsheetApp.flush();
  return ownerOrder_(publicOrder_(find_(b.bill, b.t)));
}
// ພະນັກງານບັນທຶກຜູ້ຮັບແທນ ເມື່ອເຈົ້າຂອງບິນແຈ້ງທາງ WhatsApp ຈາກເບີທີ່ສະໝັກ
function staffProxy_(b) {
  const staff = staffAuth_(b.pin);
  const f = staffFind_(b.bill);
  proxyCheck_(String(f.r[COL['ສະຖານະ'] - 1]));
  const bill = f.r[COL['ເລກບິນ'] - 1];
  const p = proxySet_(bill, b.name, b.phone, 'WhatsApp · ' + staff);
  proxyNote_(bill, p ? '👥 ຜູ້ຮັບແທນ: ' + p.name + (p.phone ? ' ' + p.phone : '') + ' (ແຈ້ງທາງ WhatsApp · ບັນທຶກໂດຍ ' + staff + ' ' + p.at + ')' : '👥 ຍົກເລີກຜູ້ຮັບແທນ (' + staff + ')');
  SpreadsheetApp.flush();
  const o = staffView_(staffFind_(b.bill));
  o.qr = { state: 'none' };
  return { staff: staff, order: o };
}

// ---------- QR ລວມບິນ: ຮັບຄຳຫຼາຍບິນເທື່ອດຽວ (Toby 02/01/2027) ----------
// staff.html#G~LPS-a,LPS-b~<ນາທີ>.<sig>  G = ມາຮັບທີ່ຮ້ານ (QR ສົດ ≤ 2 ນາທີ)
// staff.html#S~LPS-a,LPS-b~<ນາທີ>.<sig>  S = ຝາກສົ່ງ: ລູກຄ້າແຄັບສົ່ງມາທາງ WhatsApp · ໃຊ້ໄດ້ 48 ຊົ່ວໂມງ
// sig = sha256(qrKey ຂອງບິນທຳອິດ | ເລກບິນທັງໝົດ | ນາທີ | G/S) 12 ຕົວ · qrKey ໄດ້ສະເພາະເຈົ້າຂອງທີ່ໃສ່ PIN ຖືກ
const GROUP = { MAX: 10, SHIP_MIN: 2880 };
function groupSig_(bills, m, mode) {
  return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, qrKey_(bills[0]) + '|' + bills.join(',') + '|' + m + '|' + mode, Utilities.Charset.UTF_8)).slice(0, 12);
}
function groupCheck_(b) {
  const mode = b.mode === 'S' ? 'S' : 'G';
  const bills = (Array.isArray(b.bills) ? b.bills : []).map(x => String(x).trim().toUpperCase()).filter(x => /^LPS-\d{8}-\d{4}$/.test(x)).slice(0, GROUP.MAX);
  if (bills.length < 1) throw new Error('ບໍ່ມີເລກບິນໃນ QR');
  const mm = /^(\d{6,})\.([0-9a-f]{12})$/.exec(String(b.tok || ''));
  let state = 'bad', age = null;
  if (mm && groupSig_(bills, Number(mm[1]), mode) === mm[2]) {
    age = Math.floor(Date.now() / QRSEC.STEP) - Number(mm[1]);
    state = mode === 'S' ? (age >= -2 && age <= GROUP.SHIP_MIN ? 'ship' : 'old') : (age >= -2 && age <= QRSEC.FRESH ? 'ok' : 'old');
  }
  return { mode: mode, bills: bills, state: state, age: age };
}
function staffLookupGroup_(b) {
  const staff = staffAuth_(b.pin);
  const g = groupCheck_(b);
  const orders = g.bills.map(x => staffView_(staffFind_(x)));
  const p8 = phone8_(orders[0].phone);
  if (orders.some(o => phone8_(o.phone) !== p8)) throw new Error('ບິນໃນ QR ນີ້ບໍ່ແມ່ນຂອງເຈົ້າຂອງຄົນດຽວກັນ · ຢ່າມອບຄຳ');
  return { staff: staff, group: { mode: g.mode, state: g.state, age: g.age, orders: orders } };
}
function staffPickupGroup_(b) {
  staffAuth_(b.pin);
  const g = groupCheck_(b);
  if (g.state === 'bad') throw new Error('QR ລວມບິນບໍ່ຖືກຕ້ອງ · ຢ່າມອບຄຳ');
  if (g.mode === 'S' && g.state !== 'ship') throw new Error('QR ຝາກສົ່ງນີ້ໝົດອາຍຸແລ້ວ (ເກີນ 48 ຊົ່ວໂມງ) · ໃຫ້ລູກຄ້າສ້າງ QR ໃໝ່ໃນແອັບ');
  if (g.mode === 'G' && g.state !== 'ok') throw new Error('QR ບໍ່ສົດ (ອາດເປັນຮູບແຄັບ) · ໃຫ້ລູກຄ້າເປີດແອັບແລ້ວສະແກນໃໝ່');
  const views = g.bills.map(x => staffView_(staffFind_(x)));
  const p8 = phone8_(views[0].phone);
  if (views.some(o => phone8_(o.phone) !== p8)) throw new Error('ບິນບໍ່ແມ່ນຂອງເຈົ້າຂອງຄົນດຽວກັນ');
  // ກົດເທື່ອດຽວ (Toby 02/01/2027): QR ລວມທີ່ເຈົ້າຂອງສ້າງດ້ວຍ PIN = ຢືນຢັນຕົວ · ຍັງບລັອກຖ້າມີບິນທີ່ຍັງບໍ່ໄດ້ກວດ BCEL
  const pend = views.filter(o => o.autoPending);
  if (pend.length) throw new Error('ບິນ ' + pend.map(o => o.bill).join(', ') + ' ລະບົບຢືນຢັນອັດຕະໂນມັດ ຍັງບໍ່ໄດ້ກວດ BCEL · ກົດ ✓ ເງິນເຂົ້າແທ້ ໃນແຖບ ເງິນເຂົ້າ ກ່ອນ');
  const notReady = views.filter(o => o.status !== STATUS.READY);
  if (notReady.length) throw new Error('ມີບິນທີ່ມອບບໍ່ໄດ້: ' + notReady.map(o => o.bill + ' (' + o.status + ')').join(', '));
  const done = [];
  g.bills.forEach((bill, i) => {
    const r = staffPickup_(Object.assign({}, b, { bill: bill, tok: '' }),
      { groupFresh: g.mode === 'G', ship: g.mode === 'S', noLai: i > 0, trusted: true, group: g.bills });
    done.push(r.order);
  });
  return { orders: done, mode: g.mode };
}

// ---------- ສະລິບຄ່າລາຍ (ຝາກສົ່ງ): ລູກຄ້າໂອນຄ່າລາຍກ່ອນ ແລ້ວແນບສະລິບຕອນກົດຂໍແລກ (Toby 02/01/2027) ----------
// ບັນທຶກໃນໝາຍເຫດແອັດມິນ ບິນທຳອິດ: "💳 ສະລິບຄ່າລາຍ <ລິ້ງ> · ຍອດ X" · ໜ້າພະນັກງານເອົາຍອດໄປໃສ່ຊ່ອງຄ່າລາຍໃຫ້
function laiOf_(note) {
  const m = /💳 ສະລິບຄ່າລາຍ (\S+)(?: · ຍອດ ([\d,]+))?/.exec(String(note || ''));
  return m ? { url: m[1], amount: m[2] ? Number(m[2].replace(/,/g, '')) : 0 } : null;
}
// ຍອດໃນສະລິບຄ່າລາຍ: ເອົາຍອດທີ່ມີຈຸດພັນ (270,000 LAK) ກ່ອນ · ລາຍນ້ຳພື້ນຫຼັງຂອງ BCEL ມີຕົວເລກປົນ ເຄີຍອ່ານຜິດເປັນ 20,000 (ໂມນີ່ 02/01/2027)
function laiAmount_(text) {
  const U = String(text || '').toUpperCase(), c = {};
  let m; const re = /(\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?\s*(?:LAK|KIP|₭|ກີບ)/g;
  while ((m = re.exec(U))) { const v = Number(m[1].replace(/,/g, '')); if (v >= 1000) c[v] = (c[v] || 0) + 1; }
  let best = Object.keys(c).sort((x, y) => c[y] - c[x] || y - x)[0];
  if (best) return Number(best);
  const p = slipParse_(text); (p.lak || []).forEach(v => { c[v] = (c[v] || 0) + 1; });
  best = Object.keys(c).sort((x, y) => c[y] - c[x] || y - x)[0];
  return best ? Number(best) : 0;
}
function laiSlip_(b) {
  const list = (Array.isArray(b.bills) ? b.bills : []).slice(0, GROUP.MAX);
  if (!list.length) throw new Error('ບໍ່ມີບິນ');
  const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.image || ''));
  if (!m) throw new Error('ກະລຸນາເລືອກຮູບສະລິບຄ່າລາຍ');
  const bytes = Utilities.base64Decode(m[3]);
  if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບໃຫຍ່ເກີນໄປ');
  const os = list.map(x => { const o = find_(x.bill, x.t); viewPin_('o' + o.bill, o.phone, o.pin, b.pin); if (o.status !== STATUS.READY) throw new Error('ບິນ ' + o.bill + ' ບໍ່ພ້ອມຮັບ'); return o; });
  const file = folder_().createFile(Utilities.newBlob(bytes, m[1], os[0].bill + '-ຄ່າລາຍ.' + (m[2] === 'jpeg' ? 'jpg' : m[2])));
  let amount = 0;
  try { amount = laiAmount_(slipOcr_(Utilities.newBlob(bytes, m[1], 'lai.jpg'))); } catch (e) {}
  const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
  const addr = String(b.note || '').replace(/\s+/g, ' ').replace(/\|/g, '/').trim().slice(0, 200);
  if (addr) os.forEach(o => proxyNote_(o.bill, '📍 ທີ່ຢູ່ຈັດສົ່ງ: ' + addr + ' (' + when + ')'));
  proxyNote_(os[0].bill, '💳 ສະລິບຄ່າລາຍ ' + file.getUrl() + (amount ? ' · ຍອດ ' + kipTxt_(amount) : '') + ' (' + when + (os.length > 1 ? ' · ລວມບິນ ' + os.map(o => o.bill).join(', ') : '') + ')');
  SpreadsheetApp.flush();
  return { url: file.getUrl(), amount: amount };
}

// ---------- ຄຳຂໍຂາຍຄືນຈາກແອັບ (Toby 01/01/2027) ----------
// ລູກຄ້າກົດສົ່ງຂໍຂາຍຄືນ → ຂຽນໝາຍເຫດໃນແຖວບິນ + ແຈ້ງ Telegram/WhatsApp ແອັດມິນ + ຂຶ້ນໃນໜ້າພະນັກງານ (ແຖບ ເງິນເຂົ້າ)
// ລາຍການຫາຍເອງເມື່ອສະຖານະປ່ຽນ (ຂາຍຄືນ/ຮັບຄຳ) ຫຼື ພະນັກງານກົດ "ຮັບຊາບແລ້ວ"
const SELLREQ = { TAG: '📲 ຂໍຂາຍຄືນ', SHIP: '📦 ຂໍສົ່ງພັດສະດຸ', OK: '✓ ຮັບຊາບຂໍຂາຍຄືນ' };  // SHIP: ລູກຄ້າຢູ່ໄກ ຂໍໃຫ້ຮ້ານສົ່ງຄຳ (Toby 02/01/2027)
function sellRequest_(b) {
  const ship = b.kind === 'ship', TAG = ship ? SELLREQ.SHIP : SELLREQ.TAG;
  if (!ship && !sellState_().open) throw new Error('ໝົດເວລາຮັບຊື້ຄືນ · ເປີດ ' + SELLSW.OPEN + '–' + SELLSW.CLOSE);
  const list = (Array.isArray(b.bills) ? b.bills : []).slice(0, 20);
  if (!list.length) throw new Error('ບໍ່ມີບິນທີ່ຈະຂາຍ');
  const pay = String(b.pay || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  const note = String(b.note || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
  const cache = CacheService.getScriptCache();
  const done = [];
  list.forEach(x => {
    const o = find_(x.bill, x.t);
    viewPin_('o' + o.bill, o.phone, o.pin, b.pin);
    if (o.status !== STATUS.READY) return;
    if (cache.get('sellreq_' + (ship ? 's' : '') + o.bill)) { done.push(o.bill); return; }  // ກົດຊ້ຳພາຍໃນ 10 ນາທີ ບໍ່ຂຽນຊ້ຳ
    cache.put('sellreq_' + (ship ? 's' : '') + o.bill, '1', 600);
    proxyNote_(o.bill, TAG + ' ' + when + (pay ? ' · ' + pay : '') + (note ? ' · ໝາຍເຫດ: ' + note : ''));
    done.push(o.bill);
  });
  if (done.length) {
    const o = find_(list[0].bill, list[0].t);
    whatsapp_(TAG + ' (ແອັບ)\n' + o.name + ' · ' + String(o.phone).replace(/^'/, '') + '\nບິນ: ' + done.join(', ') + (pay ? '\n' + pay : '') + (note ? '\n' + note : '') + '\nກວດ WhatsApp ຂອງລູກຄ້າ ແລະ ແຈ້ງ' + (ship ? 'ຄ່າລາຍ' : 'ລາຄາຮັບຊື້ຄືນ'));
  }
  SpreadsheetApp.flush();
  return { bills: done };
}
// ---------- ເວລາຮັບຊື້ຄືນ (Toby 01/01/2027) ----------
// ປົກກະຕິເປີດເອງ 08:00–15:30 (ເວລາຮ້ານ) · ນອກເວລາ ປິດ · ໂຕບີ້ເປີດເອງໄດ້ 1–3 ຊົ່ວໂມງ (ໜ້າພະນັກງານ ຫຼື ແທັບ ຕັ້ງຄ່າລະບົບ ແຖວ 7) ຮອດເວລາປິດເອງ
const SELLSW = { PROP: 'SELL_UNTIL', ROW: 7, OPEN: '08:00', CLOSE: '15:30', MAX_HOURS: 3,
  LABEL: '📲 ຮັບຊື້ຄືນນອກເວລາ (ປົກກະຕິ 08:00–15:30 ເປີດເອງ)', OPTS: ['ປິດ (ຕາມເວລາຮ້ານ)', 'ເປີດ 1 ຊົ່ວໂມງ', 'ເປີດ 2 ຊົ່ວໂມງ', 'ເປີດ 3 ຊົ່ວໂມງ'] };
function sellInHours_() { const hm = Utilities.formatDate(new Date(), CFG.TZ, 'HH:mm'); return hm >= SELLSW.OPEN && hm < SELLSW.CLOSE; }
function sellState_() {
  try { const c = CacheService.getScriptCache(); if (!c.get('sellRow')) { sellSheetEnsure_(); c.put('sellRow', '1', 21600); } } catch (e) {}
  const P = PropertiesService.getScriptProperties();
  let u = Number(P.getProperty(SELLSW.PROP) || 0);
  if (u && Date.now() >= u) { P.deleteProperty(SELLSW.PROP); sellSheetWrite_(0, 'ໝົດເວລາ'); u = 0; }
  const inHours = sellInHours_(), extra = Date.now() < u;
  return { open: inHours || extra, inHours: inHours, extra: extra, until: u, untilText: u ? Utilities.formatDate(new Date(u), CFG.TZ, 'HH:mm') : '', from: SELLSW.OPEN, to: SELLSW.CLOSE };
}
function sellSheetEnsure_() {
  const sh = switchSheet_(); if (!sh) return null;
  if (String(sh.getRange(SELLSW.ROW, 1).getValue()) !== SELLSW.LABEL) {
    sh.getRange(SELLSW.ROW, 1, 2, 2).setValues([[SELLSW.LABEL, SELLSW.OPTS[0]], ['ສະຖານະ ຮັບຊື້ຄືນນອກເວລາ (ລະບົບຂຽນເອງ)', 'ປິດ']]);
    sh.getRange(SELLSW.ROW, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(SELLSW.OPTS, true).build()).setFontWeight('bold').setFontSize(14);
    sh.getRange(SELLSW.ROW, 1).setNote('ປົກກະຕິລູກຄ້າກົດຂໍຂາຍຄືນໃນແອັບໄດ້ ' + SELLSW.OPEN + '–' + SELLSW.CLOSE + ' · ນອກເວລາ ເລືອກ "ເປີດ…" ເມື່ອຢາກຮັບຊື້ ຮອດເວລາແລ້ວປິດເອງ');
  }
  return sh;
}
function sellSheetWrite_(until, why) {
  try {
    const sh = sellSheetEnsure_(); if (!sh) return;
    if (!until) sh.getRange(SELLSW.ROW, 2).setValue(SELLSW.OPTS[0]);
    sh.getRange(SELLSW.ROW + 1, 2).setValue(until ? '📲 ເປີດຢູ່ ຮອດ ' + Utilities.formatDate(new Date(until), CFG.TZ, 'dd/MM HH:mm')
      : 'ປິດ' + (why ? ' (' + why + ' ' + Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM HH:mm') + ')' : ''));
  } catch (e) {}
}
function sellFromSheet_(sh, v) {
  const h = Number((/(\d+)/.exec(String(v || '')) || [])[1] || 0), P = PropertiesService.getScriptProperties();
  const u = h > 0 ? Date.now() + Math.min(h, SELLSW.MAX_HOURS) * 3600000 : 0;
  if (u) P.setProperty(SELLSW.PROP, String(u)); else P.deleteProperty(SELLSW.PROP);
  sh.getRange(SELLSW.ROW + 1, 2).setValue(u ? '📲 ເປີດຢູ່ ຮອດ ' + Utilities.formatDate(new Date(u), CFG.TZ, 'dd/MM HH:mm') : 'ປິດ');
}
function staffSellSet_(b) {
  staffAuth_(b.pin);
  const h = Math.max(0, Math.min(SELLSW.MAX_HOURS, Number(b.hours) || 0)), P = PropertiesService.getScriptProperties();
  const u = h ? Date.now() + h * 3600000 : 0;
  if (u) P.setProperty(SELLSW.PROP, String(u)); else P.deleteProperty(SELLSW.PROP);
  sellSheetWrite_(u, u ? '' : 'ປິດໂດຍພະນັກງານ');
  if (u) { try { sellSheetEnsure_().getRange(SELLSW.ROW, 2).setValue(SELLSW.OPTS[h]); } catch (e) {} }
  return sellState_();
}
function sellReqList_() {
  const sh = orders_(), last = sh.getLastRow(), out = [];
  if (last < 2) return out;
  sh.getRange(2, 1, last - 1, HEAD.length).getValues().forEach((r, i) => {
    const g = h => r[COL[h] - 1], note = String(g('ໝາຍເຫດແອັດມິນ') || '');
    const a1 = note.lastIndexOf(SELLREQ.TAG), a2 = note.lastIndexOf(SELLREQ.SHIP), at = Math.max(a1, a2), kind = a2 > a1 ? 'ship' : 'sell';
    if (at < 0 || String(g('ສະຖານະ')) !== STATUS.READY || note.lastIndexOf(SELLREQ.OK) > at) return;
    out.push({ bill: g('ເລກບິນ'), name: String(g('ຊື່ລູກຄ້າ') || ''), phone: String(g('ເບີໂທ') || '').replace(/^'/, ''), item: String(g('ລາຍການ') || ''),
      qty: g('ຈຳນວນ'), grams: g('ນ້ຳໜັກ (g)'), row: i + 2,
      sameDay: g('ເວລາສັ່ງ') instanceof Date && Utilities.formatDate(g('ເວລາສັ່ງ'), CFG.TZ, 'yyyyMMdd') === Utilities.formatDate(new Date(), CFG.TZ, 'yyyyMMdd'), text: note.slice(at + (kind === 'ship' ? SELLREQ.SHIP : SELLREQ.TAG).length).split(' | ')[0].trim(), autoPending: autoPending_(note), kind: kind });
  });
  return out;
}
function staffSellReqOk_(b) {
  const staff = staffAuth_(b.pin);
  const f = staffFind_(b.bill);
  proxyNote_(f.r[COL['ເລກບິນ'] - 1], SELLREQ.OK + ' ' + staff + ' ' + Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM HH:mm'));
  SpreadsheetApp.flush();
  return { sellReqs: sellReqList_() };
}

// ---------- ໂອນເງິນໃຫ້ລູກຄ້າ + ແນບສະລິບ ຈາກໜ້າພະນັກງານ (Toby 01/01/2027) ----------
// ຂາຍຄືນ (LPS): ໃສ່ລາຄາ + ສະລິບ → ສະຖານະ "ຂາຍຄືນໃຫ້ຮ້ານ" · ຖອນເງິນ (SAV): ສະລິບ → "ຖອນແລ້ວ"
// ບໍ່ຕ້ອງຫາແຖວໃນຊີດ · ກວດ BCEL ກ່ອນ (ບລັອກຄືກັນກັບໃນຊີດ) · ສະລິບເກັບໃນ Drive ລິ້ງໃສ່ "ສະລິບໂອນໃຫ້ລູກຄ້າ" (ລູກຄ້າເຫັນໃນແອັບ)
function wdList_() {
  const test = x => /ທົດສອບ|ບໍ່ແມ່ນລູກຄ້າຈິງ/.test(String(x.name || '') + ' ' + String(x.note || ''));
  const rows = saveRows_();
  return rows.filter(x => x.type === STYPE.WD && x.status === SSTATUS.WD_WAIT && !test(x)).map(x => ({
    id: x.id, name: String(x.name || ''), phone: x.phone, amount: x.amount, fee: x.fee, net: x.amount - x.fee, row: x.row,
    payout: String(x.payout || ''), time: x.time instanceof Date ? Utilities.formatDate(x.time, CFG.TZ, 'dd/MM HH:mm') : String(x.time || ''),
    autoPending: rows.some(y => y.type === STYPE.DEP && y.status === SSTATUS.DEP_OK && phone8_(y.phone) === phone8_(x.phone) && autoPending_(y.note)),
  }));
}
function staffPayout_(b) {
  const staff = staffAuth_(b.pin);
  const id = String(b.id || '').trim().toUpperCase();
  if (!/^(LPS|SAV)-\d{8}-\d{4}$/.test(id)) throw new Error('ເລກລາຍການບໍ່ຖືກ');
  const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.image || ''));
  if (!m) throw new Error('ກະລຸນາເລືອກຮູບສະລິບທີ່ໂອນໃຫ້ລູກຄ້າ');
  const bytes = Utilities.base64Decode(m[3]);
  if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບໃຫຍ່ເກີນໄປ');
  const bill = id.indexOf('LPS') === 0, amount = Math.round(Number(String(b.amount || '').replace(/[^0-9]/g, '')) || 0);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = bill ? orders_() : saveSheet_(), C = bill ? COL : SCOL, last = sh.getLastRow();
    const i = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0]).toUpperCase()).indexOf(id) : -1;
    if (i < 0) throw new Error('ບໍ່ພົບລາຍການ ' + id);
    const row = i + 2, r = sh.getRange(row, 1, 1, (bill ? HEAD : SHEAD).length).getValues()[0], g = h => r[C[h] - 1];
    const st = String(g('ສະຖານະ')), note = g('ໝາຍເຫດແອັດມິນ');
    let out;
    if (bill) {
      if (st !== STATUS.READY) throw new Error('ບິນນີ້ຂາຍຄືນບໍ່ໄດ້ ສະຖານະ: ' + st);
      if (autoPending_(note)) throw new Error(HOLD.MSG);
      if (!(amount > 0)) throw new Error('ໃສ່ລາຄາຮັບຊື້ຄືນ');
      if (amount > Number(g('ຍອດໂອນ (ກີບ)') || 0) * 2) throw new Error('ລາຄາສູງຜິດປົກກະຕິ (ເກີນ 2 ເທົ່າຂອງລາຄາຊື້) · ກວດຈຳນວນອີກຄັ້ງ');
    } else {
      if (String(g('ປະເພດ')) !== STYPE.WD || st !== SSTATUS.WD_WAIT) throw new Error('ລາຍການນີ້ບໍ່ແມ່ນ "ລໍຖ້າຖອນເງິນ" ສະຖານະ: ' + st);
      const p8 = phone8_(g('ເບີໂທ'));
      if (saveRows_().some(y => y.type === STYPE.DEP && y.status === SSTATUS.DEP_OK && phone8_(y.phone) === p8 && autoPending_(y.note))) throw new Error(HOLD.MSG);
    }
    const ext = m[2] === 'jpeg' ? 'jpg' : m[2];
    const file = folder_().createFile(Utilities.newBlob(bytes, m[1], id + '-ໂອນໃຫ້ລູກຄ້າ.' + ext));
    const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
    sh.getRange(row, C['ສະລິບໂອນໃຫ້ລູກຄ້າ']).setValue(file.getUrl());
    const nc = sh.getRange(row, C['ໝາຍເຫດແອັດມິນ']);
    if (bill) {
      sh.getRange(row, C['ລາຄາຮັບຊື້ຄືນ (ກີບ)']).setValue(amount).setNumberFormat('#,##0');
      sh.getRange(row, C['ສະຖານະ']).setValue(STATUS.SOLD);
      stamp_(sh.getRange(row, C['ເວລາຂາຍຄືນ']));
      nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + '💸 ໂອນເງິນຂາຍຄືນ ' + kipTxt_(amount) + ' ກີບ ແນບສະລິບໂດຍ ' + staff + ' ' + when);
      out = { kind: 'sell', amount: amount };
    } else {
      sh.getRange(row, C['ສະຖານະ']).setValue(SSTATUS.WD_DONE);
      stamp_(sh.getRange(row, C['ເວລາຢືນຢັນ']));
      const net = (Number(g('ຈຳນວນເງິນ (ກີບ)')) || 0) - (Number(g('ຄ່າທຳນຽມ (ກີບ)')) || 0);
      nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + '💸 ໂອນເງິນຖອນ ' + kipTxt_(net) + ' ກີບ ແນບສະລິບໂດຍ ' + staff + ' ' + when);
      out = { kind: 'wd', amount: net, gross: Number(g('ຈຳນວນເງິນ (ກີບ)')) || 0, fee: Number(g('ຄ່າທຳນຽມ (ກີບ)')) || 0 };
    }
    try { const stc = sh.getRange(row, C['ສະຖານະ']); stc.setNote((stc.getNote() ? stc.getNote() + '\n' : '') + when + '  ' + st + ' → ' + (bill ? STATUS.SOLD : SSTATUS.WD_DONE) + '  (ໜ້າພະນັກງານ ' + staff + ')'); } catch (e) {}
    SpreadsheetApp.flush();
    return Object.assign(out, { id: id, name: String(g('ຊື່ລູກຄ້າ') || ''), phone: String(g('ເບີໂທ') || '').replace(/^'/, ''), item: bill ? String(g('ລາຍການ') || '') : '', qty: bill ? g('ຈຳນວນ') : '', staff: staff });
  } finally { lock.releaseLock(); }
}

// ---------- ຕົວຊ່ວຍ ----------
function orders_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(CFG.ORDER_SHEET);
  if (!sh) throw new Error('ລະບົບຍັງບໍ່ໄດ້ຕັ້ງຄ່າ (ແລ່ນ setup ກ່ອນ)');
  // ເພີ່ມຖັນ ແລະ ຫົວຖັນໃໝ່ເອງ ເມື່ອ HEAD ຍາວຂຶ້ນ
  if (sh.getMaxColumns() < HEAD.length) sh.insertColumnsAfter(sh.getMaxColumns(), HEAD.length - sh.getMaxColumns());
  if (String(sh.getRange(1, HEAD.length).getValue()) !== HEAD[HEAD.length - 1]) {
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
    // ອັບເດດລາຍການສະຖານະໃນຊ່ອງເລືອກ (ເຊັ່ນ ເພີ່ມ "ຂາຍຄືນໃຫ້ຮ້ານ")
    const rule = SpreadsheetApp.newDataValidation().requireValueInList(Object.values(STATUS), true).build();
    sh.getRange(2, COL['ສະຖານະ'], 2000, 1).setDataValidation(rule);
  }
  return sh;
}

function find_(bill, token) {
  bill = String(bill || ''); token = String(token || '');
  if (!bill || !token) throw new Error('ບໍ່ພົບບິນ');
  const sh = orders_();
  const last = sh.getLastRow();
  if (last < 2) throw new Error('ບໍ່ພົບບິນ');
  const vals = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
  for (let i = vals.length - 1; i >= 0; i--) {
    const r = vals[i];
    if (r[COL['ເລກບິນ'] - 1] === bill && r[COL['token'] - 1] === token) return rowObj_(r, i + 2);
  }
  throw new Error('ບໍ່ພົບບິນ');
}

// ມື້ ແລະ ເວລາປະມານທີ່ລູກຄ້າຈະມາຮັບຄຳ: ມື້ນີ້ ຫາ 31 ມື້ ຕາມເວລາລາວ, ຊ່ວງເວລາໃນເວລາເປີດຮ້ານ 8:00–15:30
const PICK_SLOTS = ['08:00–10:00', '10:00–12:00', '12:00–14:00', '14:00–15:30'];
function appt_(date, slot) {
  date = String(date || ''); slot = String(slot || '');
  if (!date && !slot) return ''; // ເລືອກພາຍຫຼັງໄດ້ໃນໃບຈອງ
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('ກະລຸນາເລືອກມື້ມາຮັບຄຳ');
  if (PICK_SLOTS.indexOf(slot) < 0) throw new Error('ກະລຸນາເລືອກເວລາປະມານທີ່ຈະມາຮັບຄຳ');
  const today = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd');
  const max = Utilities.formatDate(new Date(Date.now() + 31 * 86400000), CFG.TZ, 'yyyy-MM-dd');
  if (date < today || date > max) throw new Error('ມື້ມາຮັບຄຳຕ້ອງເປັນມື້ນີ້ ຫາ 30 ມື້');
  const p = date.split('-');
  return p[2] + '/' + p[1] + '/' + p[0] + ' ເວລາ ' + slot;
}

// ລູກຄ້າເລືອກ ຫຼື ປ່ຽນມື້ມາຮັບຄຳພາຍຫຼັງ ຈາກໜ້າໃບຈອງ
function setAppt_(b) {
  const o = find_(b.bill, b.t);
  if ([STATUS.DONE, STATUS.SOLD, STATUS.CANCEL, STATUS.EXPIRED].indexOf(o.status) >= 0) throw new Error('ບິນນີ້ປ່ຽນມື້ມາຮັບບໍ່ໄດ້ແລ້ວ');
  // ລູກຄ້າຍົກເລີກນັດໄດ້ (Toby 01/01/2027): clear = ລຶບມື້ນັດອອກ ເລືອກໃໝ່ພາຍຫຼັງໄດ້
  const appt = b.clear ? '' : appt_(b.pickDate, b.pickTime);
  if (!appt && !b.clear) throw new Error('ກະລຸນາເລືອກມື້ ແລະ ເວລາ');
  orders_().getRange(o.row, COL['ນັດມາຮັບ']).setValue(appt);
  SpreadsheetApp.flush();
  return publicOrder_(find_(b.bill, b.t));
}

function rowObj_(r, row) {
  const g = h => r[COL[h] - 1];
  return {
    row: row, bill: g('ເລກບິນ'), created: g('ເວລາສັ່ງ'), name: g('ຊື່ລູກຄ້າ'), phone: String(g('ເບີໂທ')),
    item: g('ລາຍການ'), qty: g('ຈຳນວນ'), grams: g('ນ້ຳໜັກ (g)'), price: g('ລາຄາຕໍ່ໜ່ວຍ (ກີບ)'),
    total: g('ຍອດໂອນ (ກີບ)'), due: g('ໂອນກ່ອນ'), slipAt: g('ເວລາແນບສະລິບ'), status: g('ສະຖານະ'),
    pickup: g('ຮັບຄຳພາຍໃນ'), appt: String(g('ນັດມາຮັບ') || ''), paidAt: g('ເວລາຢືນຢັນເງິນ'), doneAt: g('ເວລາຮັບຄຳ'),
    soldAt: g('ເວລາຂາຍຄືນ'), soldPrice: g('ລາຄາຮັບຊື້ຄືນ (ກີບ)'), pin: String(g('pin') || ''),
  };
}

// ---------- PIN ກ່ອນເບິ່ງໃບຈອງ (Toby 30/12/2026) ----------
// ລິ້ງໃບຈອງ (bill + token) ຢ່າງດຽວ ບໍ່ພໍ: ຕ້ອງໃສ່ PIN ຂອງເບີທີ່ສັ່ງ · ຜິດ 5 ເທື່ອ ລັອກ 15 ນາທີ ຕໍ່ໃບຈອງ
function last4_(phone) { return String(phone || '').replace(/[^0-9]/g, '').slice(-4); }
function viewPin_(key, phone, stored, pin) {
  const need = (msg) => { const e = new Error(msg); e.needPin = true; e.last4 = last4_(phone); return e; };
  pin = String(pin || '').trim();
  if (!pin) throw need('ກະລຸນາໃສ່ PIN ເພື່ອເບິ່ງໃບຈອງ');
  loginGate_();
  const cache = CacheService.getScriptCache(), ck = 'vpin_' + key;
  const n = Number(cache.get(ck) || 0);
  if (n >= 5) throw need('ໃສ່ PIN ຜິດຫຼາຍເທື່ອ ກະລຸນາລອງໃໝ່ໃນ 15 ນາທີ ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747');
  if (!stored || pinHash_(phone, pin) !== String(stored)) {
    cache.put(ck, String(n + 1), 900); loginFail_();
    throw need('PIN ບໍ່ຖືກ · ໃຊ້ PIN ດຽວກັບທີ່ເຂົ້າສູ່ລະບົບ (ເບີລົງທ້າຍ ' + last4_(phone) + ')');
  }
  cache.remove(ck);
}
// ຄຳຕອບຫຼັງແນບສະລິບ/ນັດມື້: ບໍ່ມີ PIN ຖືກ → ບໍ່ສົ່ງຊື່ ແລະ ເບີ
function privOrder_(order, b) {
  try { const o = find_(b.bill, b.t); viewPin_('o' + o.bill, o.phone, o.pin, b.pin); return ownerOrder_(order); }
  catch (e) { return Object.assign({}, order, { name: '', phone: '' }); }
}

function publicOrder_(o) {
  const f = d => (d instanceof Date) ? Utilities.formatDate(d, CFG.TZ, 'dd/MM/yyyy HH:mm') : '';
  const fd = d => (d instanceof Date) ? Utilities.formatDate(d, CFG.TZ, 'dd/MM/yyyy') : '';
  const phone = String(o.phone).replace(/^'/, '');
  return {
    bill: o.bill, created: f(o.created), name: o.name,
    phone: phone.length > 4 ? phone.slice(0, -4).replace(/[0-9]/g, '•') + phone.slice(-4) : phone,
    item: o.item, qty: o.qty, grams: o.grams, price: o.price, total: o.total,
    due: f(o.due), dueMs: (o.due instanceof Date) ? o.due.getTime() : 0, slipAt: f(o.slipAt),
    late: (o.slipAt instanceof Date) && (o.due instanceof Date) && o.slipAt.getTime() > o.due.getTime() + 5 * 60000,
    // ເກີນເວລາລັອກລາຄາແລ້ວ ຍັງບໍ່ແນບສະລິບ: ສະແດງ ໝົດເວລາໂອນ (ຍັງແນບສະລິບຊ້າໄດ້ພາຍໃນ 24 ຊົ່ວໂມງ)
    status: (o.status === STATUS.WAIT_PAY && o.due instanceof Date && Date.now() > o.due.getTime() + 5 * 60000) ? STATUS.EXPIRED : o.status, appt: o.appt || '', pickup: CFG.PICKUP_MONTHS > 0 ? fd(o.pickup) : 'ບໍ່ຈຳກັດເວລາ', paidAt: f(o.paidAt), doneAt: o.status === STATUS.DONE ? f(o.doneAt) : '',
    soldAt: o.status === STATUS.SOLD ? f(o.soldAt) : '', soldPrice: Number(o.soldPrice) || 0,
    jewelry: String(o.item).indexOf('ຮູບປະພັນ') >= 0,
  };
}

function folder_() {
  const it = DriveApp.getFoldersByName(CFG.SLIP_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(CFG.SLIP_FOLDER);
}

function notify_(o, slipUrl, late, img, warn, chk) {
  const big = Number(o.grams) >= BIG.GRAMS ? '🔔 ບິນໃຫຍ່ ' + o.grams + ' g · ຖ້າເງິນເຂົ້າ ຕັດລາຄາທີ່ສາຂາໃຫຍ່ມື້ນີ້ (ຖ້າບໍ່ມີຄຳໃນສະຕັອກພໍ)\n' : '';
  const body = big + (chk ? chk.text + '\n' : '') + (warn ? warn + '\n' : '') + (late ? '⚠️ ແນບສະລິບຫຼັງໝົດເວລາລັອກລາຄາ ກວດເວລາໂອນໃນສະລິບ\n' : '') + 'ບິນໃໝ່ລໍຖ້າກວດເງິນ\n\nເລກບິນ: ' + o.bill + '\nລູກຄ້າ: ' + o.name + ' ' + String(o.phone).replace(/^'/, '') +
    '\nລາຍການ: ' + o.item + ' x ' + o.qty + (o.appt ? '\nນັດມາຮັບ: ' + o.appt : '') + '\nຍອດໂອນ: ' + Number(o.total).toLocaleString('en-US') + ' ກີບ\nສະລິບ: ' + slipUrl +
    '\n\nກວດເງິນເຂົ້າໃນແອັບທະນາຄານ ໃຫ້ຕົງຍອດ ແລ້ວປ່ຽນສະຖານະໃນຊີດ "' + CFG.ORDER_SHEET + '" ເປັນ "' + STATUS.READY + '"';
  // 1) WhatsApp ແອັດມິນ: ສົ່ງຜ່ານບໍລິການພາຍນອກ (CallMeBot) ຈຶ່ງສົ່ງແຕ່ເລກບິນ ບໍ່ສົ່ງຊື່ ເບີ ຍອດເງິນ
  whatsapp_((big ? '🔔 ບິນໃຫຍ່ ' + o.grams + ' g · ຕັດລາຄາ\n' : '') + (chk ? chk.short + '\n' : '') + (warn ? '⚠️ ລູກຄ້າມີລາຍການອື່ນຄ້າງ ກວດຍອດໃຫ້ຕົງ\n' : '') + (late ? '⚠️ ແນບສະລິບຫຼັງໝົດເວລາ\n' : '') + 'ບິນໃໝ່ລໍຖ້າກວດເງິນ: ' + o.bill + '\nເບິ່ງລາຍລະອຽດໃນອີເມວ ຫຼື ຊີດ "' + CFG.ORDER_SHEET + '"');
  // 2) ອີເມວ ມີຮູບສະລິບໃຫຍ່ໃນນັ້ນເລີຍ
  slipMail_({ id: o.bill, name: o.name, phone: o.phone, amount: o.total, item: o.item + ' x ' + o.qty, late: late, url: slipUrl, img: img, body: body, chk: chk,
    todo: 'ຊີດ "' + CFG.ORDER_SHEET + '" → "' + STATUS.READY + '"' });
}

// ອີເມວກວດສະລິບ (27/12/2026): ຍອດ ຊື່ ເລກລາຍການ ຢູ່ຫົວເລື່ອງ · ຮູບສະລິບຂະໜາດເຕັມຢູ່ໃນອີເມວ ບໍ່ຕ້ອງກົດລິ້ງ
function slipMail_(x) {
  const to = CFG.NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  if (!to) return;
  const h = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const amt = Number(x.amount).toLocaleString('en-US') + ' ກີບ';
  const subject = (x.chk ? x.chk.icon + ' ' : '') + (x.late ? '⚠️ ຊ້າ · ' : '') + amt + ' · ' + x.name + ' · ' + x.id;
  const html = '<div style="font-family:sans-serif;max-width:640px;color:#2b1315">' +
    (x.chk ? '<p style="background:' + (x.chk.level === 'ok' ? '#d7f0dc;color:#14532d' : x.chk.level === 'bad' ? '#f4c7c3;color:#9a1b1b' : '#fff2a8;color:#5b4200') + ';padding:10px;border-radius:8px;font-size:16px"><b>' + h(x.chk.head) + '</b><br>' + x.chk.items.map(h).join('<br>') + '</p>' : '') +
    (x.late ? '<p style="background:#f4c7c3;color:#9a1b1b;padding:10px;border-radius:8px;font-size:16px"><b>⚠️ ແນບສະລິບຫຼັງໝົດເວລາ ກວດເວລາໂອນໃນສະລິບ</b></p>' : '') +
    '<div style="font-size:32px;font-weight:bold;color:#b50f22">' + h(amt) + '</div>' +
    '<div style="font-size:18px;line-height:1.6"><b>' + h(x.name) + '</b> · ' + h(String(x.phone).replace(/^'/, '')) + '<br>' + h(x.id) + ' · ' + h(x.item) +
    '<br>ແນບສະລິບ ' + Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm:ss') + '</div>' +
    '<p style="background:#fff2a8;padding:10px;border-radius:8px;font-size:15px">ທຽບ <b>4 ໂຕທ້າຍເລກອ້າງອີງ + ຍອດເງິນ</b> ກັບເງິນເຂົ້າໃນ BCEL One<br>LDB ໃຊ້ ເລກອ້າງອີງ 1 (FQR…)<br>ກົງແລ້ວ ປ່ຽນ ' + h(x.todo) + '</p>' +
    (x.img ? '<img src="cid:slip" alt="ສະລິບ" style="width:100%;max-width:640px;height:auto;display:block">' : '') +
    '<p><a href="' + h(x.url) + '">ເປີດຮູບສະລິບໃນ Drive</a></p></div>';
  try {
    const opt = { htmlBody: html };
    if (x.img) opt.inlineImages = { slip: x.img };
    MailApp.sendEmail(to, subject, x.body, opt);
  } catch (err) {
    try { MailApp.sendEmail(to, subject, x.body); } catch (e2) {} // ສົ່ງຮູບບໍ່ໄດ້ ຢ່າງໜ້ອຍໄດ້ຂໍ້ຄວາມ ແລະ ລິ້ງ
  }
}

// ທົດສອບ: ເລືອກ testSlipEmail ແລ້ວກົດ Run → ສົ່ງສະລິບລ່າສຸດໃນຊີດ "ອອມຄຳ" ເຂົ້າອີເມວ (ບໍ່ປ່ຽນຂໍ້ມູນໃດໆ)
function testSlipEmail() {
  const sh = saveSheet_(), t = saveRows_().filter(r => r.slipAt).pop();
  if (!t) { Logger.log('ຍັງບໍ່ມີສະລິບໃນຊີດ'); return; }
  const url = String(sh.getRange(t.row, SCOL['ສະລິບ']).getValue());
  const id = (/[-\w]{25,}/.exec(url) || [''])[0];
  slipMail_({ id: 'ທົດສອບ ' + t.id, name: t.name, phone: t.phone, amount: t.amount, item: 'ອອມເປັນເງິນ', url: url, img: DriveApp.getFileById(id).getBlob(), body: 'ທົດສອບ ' + url, todo: 'ບໍ່ຕ້ອງປ່ຽນ (ທົດສອບ)' });
  Logger.log('ສົ່ງແລ້ວ ເປີດ Gmail ເບິ່ງ');
}

// ແຈ້ງເຕືອນແອັດມິນສັ້ນໆ: ສົ່ງ Telegram (ຖ້າຕັ້ງແລ້ວ) ແລະ WhatsApp CallMeBot (ຖ້າມີກະແຈ)
// ຂໍ້ຄວາມສັ້ນມີແຕ່ເລກບິນ/ລະຫັດ ບໍ່ມີຊື່ ເບີ ຍອດເງິນ ເພາະສົ່ງຜ່ານບໍລິການພາຍນອກ
function whatsapp_(text) {
  telegram_(text);
  const key = PropertiesService.getScriptProperties().getProperty('CALLMEBOT_APIKEY');
  if (!key || !CFG.ADMIN_WHATSAPP) return 'no key';
  const url = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(CFG.ADMIN_WHATSAPP) +
    '&text=' + encodeURIComponent(text) + '&apikey=' + encodeURIComponent(key);
  try {
    const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    return r.getResponseCode() + ' ' + r.getContentText().slice(0, 200);
  } catch (err) { return String(err); }
}

// ອີເມວຫາແອັດມິນ (Gmail ເຈົ້າຂອງຊີດ ຫຼື CFG.NOTIFY_EMAIL)
function mailAdmin_(subject, body) {
  const to = CFG.NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  if (to) { try { MailApp.sendEmail(to, subject, body); } catch (err) {} }
}

// ---------- Telegram ----------
// Script properties: TELEGRAM_TOKEN (ຈາກ @BotFather) ແລະ TELEGRAM_CHAT (ຕັ້ງເອງດ້ວຍ telegramSetup)
function telegram_(text) {
  const pr = PropertiesService.getScriptProperties();
  const token = pr.getProperty('TELEGRAM_TOKEN'), chat = pr.getProperty('TELEGRAM_CHAT');
  if (!token || !chat) return 'no telegram';
  try {
    const r = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      payload: JSON.stringify({ chat_id: chat, text: text, disable_web_page_preview: true })
    });
    return r.getResponseCode() + ' ' + r.getContentText().slice(0, 200);
  } catch (err) { return String(err); }
}

// ຕັ້ງ Telegram: ສົ່ງ /start ຫາບອທຂອງຮ້ານກ່ອນ ແລ້ວເລືອກ telegramSetup ກົດ Run
function telegramSetup() {
  const pr = PropertiesService.getScriptProperties();
  const token = pr.getProperty('TELEGRAM_TOKEN');
  if (!token) { Logger.log('ຍັງບໍ່ມີ TELEGRAM_TOKEN ໃນ Script properties'); return; }
  const r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/getUpdates', { muteHttpExceptions: true }).getContentText());
  if (!r.ok) { Logger.log('TOKEN ບໍ່ຖືກ: ' + JSON.stringify(r).slice(0, 200)); return; }
  const m = (r.result || []).map(u => u.message || u.my_chat_member).filter(x => x && x.chat).pop();
  if (!m) { Logger.log('ຍັງບໍ່ເຫັນຂໍ້ຄວາມ: ເປີດບອທໃນ Telegram ກົດ Start ຫຼື ພິມ /start ແລ້ວ Run ໃໝ່'); return; }
  pr.setProperty('TELEGRAM_CHAT', String(m.chat.id));
  Logger.log('ຕັ້ງແລ້ວ TELEGRAM_CHAT = ' + m.chat.id + ' (' + (m.chat.first_name || m.chat.title || '') + ')');
  Logger.log(telegram_('✅ ເຊື່ອມ Telegram ກັບລະບົບ ຮ້ານຄຳ ລິດປະສົງ ສຳເລັດ'));
}

// ທົດສອບອີເມວ: ເລືອກ testEmail ແລ້ວກົດ Run
function testEmail() {
  mailAdmin_('ທົດສອບແຈ້ງເຕືອນ ຮ້ານຄຳ ລິດປະສົງ', 'ທົດສອບແຈ້ງເຕືອນທາງອີເມວ ✅');
  Logger.log('ສົ່ງໄປ ' + (CFG.NOTIFY_EMAIL || Session.getEffectiveUser().getEmail()));
}

// ທົດສອບ WhatsApp: ເລືອກຟັງຊັນ testWhatsApp ແລ້ວກົດ Run
function testWhatsApp() {
  const res = whatsapp_('ທົດສອບແຈ້ງເຕືອນ WhatsApp ຈາກລະບົບສັ່ງຊື້ ຮ້ານຄຳ ລິດປະສົງ ✅');
  Logger.log(res);
  return res;
}

// ຂໍ້ຄວາມທີ່ລູກຄ້າພິມ (ຊື່ ທີ່ຢູ່ ບັນຊີ): ຕັດ = + - @ ທາງໜ້າອອກ ເພື່ອບໍ່ໃຫ້ກາຍເປັນສູດໃນຊີດ
// (ສູດທີ່ແອບໃສ່ມາ ອາດດຶງຂໍ້ມູນລູກຄ້າຄົນອື່ນອອກໄປໄດ້)
function text_(s, max) {
  return clean_(s, max).replace(/^[=+\-@\s]+/, '').trim();
}

// ກັນການຍິງລະບົບ: ນັບຈຳນວນຄັ້ງໃນ CacheService ຖ້າເກີນ limit ພາຍໃນ sec ວິນາທີ ໃຫ້ປະຕິເສດ
function limit_(key, max, sec, msg) {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('rl_' + key) || 0);
  if (n >= max) throw new Error(msg || 'ມີການໃຊ້ງານຫຼາຍເກີນໄປ ກະລຸນາລໍຖ້າສັກຄູ່ ແລ້ວລອງໃໝ່');
  cache.put('rl_' + key, String(n + 1), sec);
}

// PIN ທີ່ເດົາງ່າຍ: ເລກຊ້ຳ (111111), ລຽງ (123456, 654321), 6 ໂຕທ້າຍຂອງເບີໂທ, ວັນເກີດ
function weakPin_(pin, phone, dob) {
  if (/^(\d)\1{5}$/.test(pin)) return true;
  if ('0123456789012345'.indexOf(pin) >= 0 || '9876543210987654'.indexOf(pin) >= 0) return true;
  if (/^(\d\d)\1\1$/.test(pin) || /^(\d{3})\1$/.test(pin)) return true; // 121212, 123123
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  if (digits.length >= 6 && digits.slice(-6) === pin) return true;
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dob || ''));
  if (d) {
    const y2 = d[1].slice(2);
    if ([d[3] + d[2] + y2, y2 + d[2] + d[3], d[2] + d[3] + y2, d[3] + d[2] + d[1].slice(0, 2)].indexOf(pin) >= 0) return true;
  }
  return false;
}

// ນັບ PIN ຜິດລວມທັງລະບົບ ກັນການລອງ PIN ຍອດນິຍົມກັບຫຼາຍເບີ
function loginGate_() {
  const n = Number(CacheService.getScriptCache().get('gfail') || 0);
  if (n >= CFG.LOGIN_FAILS_15MIN) throw new Error('ລະບົບປິດການເຂົ້າສູ່ລະບົບຊົ່ວຄາວ ກະລຸນາລອງໃໝ່ໃນ 15 ນາທີ ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747');
}
function loginFail_() {
  const cache = CacheService.getScriptCache();
  cache.put('gfail', String(Number(cache.get('gfail') || 0) + 1), 900);
}

function clean_(s, max) {
  return String(s || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, max);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// =====================================================================
// ---------- ບັນຊີເງິນເກົ່າ (ຝາກເງິນໄວ້ແລກເປັນຄຳ) · ຊື່ແຜ່ນງານເກົ່າ ຫ້າມປ່ຽນ ----------
// ລູກຄ້າໂອນເງິນເປັນຮອບ 100,000–1,000,000 ກີບ. ຍອດນັບເປັນເງິນກີບ.
// ນ້ຳໜັກທີ່ສະແດງເປັນການທຽບໂດຍປະມານ ຕາມລາຄາຄຳ 1 ບາດ ປັດຈຸບັນ.
// ແລກເປັນຄຳ (≥ 1 ຫຸນ) ຕາມລາຄາ ณ ເວລາແລກ · ຖອນເງິນ ຫັກຄ່າທຳນຽມ 100,000 ກີບ.
// =====================================================================
const SAVE = {
  SHEET: 'ອອມຄຳ',
  STEP: 1000, MIN: 100000, MAX: 5000000,     // ຍອດຕໍ່ຄັ້ງ 100,000 – 5,000,000 ກີບ ພິມເອງໄດ້ (ຈາກ 1,000,000 ກີບ, 22/12/2026)
  FEE_PCT: 5, FEE_MIN: 20000,                // ຄ່າທຳນຽມຖອນເງິນ 5% ຂອງຍອດຖອນ ຕ່ຳສຸດ 20,000 ກີບ (ຈາກ 100,000 ກີບ/ຄັ້ງ, 21/12/2026)
  CAP_ITEM: '1 ບາດ',                          // ເພດານຍອດເງິນ = ລາຄາຄຳຮູບປະພັນ 1 ບາດ ປັດຈຸບັນ
  PAY_MINUTES: 15,                           // ຕ້ອງໂອນ ແລະ ແນບສະລິບພາຍໃນ 15 ນາທີ (22/12/2026) ເກີນ = ໝົດເວລາໂອນ
  SLIP_HOURS: 24,                            // ໂອນແລ້ວແຕ່ແນບຊ້າ: ຍັງແນບໄດ້ພາຍໃນ 24 ຊົ່ວໂມງ (ແອັດມິນກວດເວລາໂອນ)
};
const STYPE = { DEP: 'ຝາກ', RED: 'ແລກຄຳ', WD: 'ຖອນເງິນ' };
// ຄ່າທຳນຽມຖອນ: % ຂອງຍອດ ປັດຂຶ້ນເປັນພັນ ບໍ່ຕ່ຳກວ່າ FEE_MIN
function saveFee_(amount) { return Math.max(SAVE.FEE_MIN, Math.ceil(amount * SAVE.FEE_PCT / 100 / 1000) * 1000); }
const SSTATUS = {
  DEP_WAIT: 'ລໍຖ້າໂອນເງິນ', DEP_CHECK: 'ລໍຖ້າກວດເງິນ', DEP_OK: 'ຢືນຢັນແລ້ວ', DEP_EXP: 'ໝົດເວລາໂອນ',
  RED_WAIT: 'ລໍຖ້າຮັບຄຳ', RED_DONE: 'ຮັບຄຳແລ້ວ',
  WD_WAIT: 'ລໍຖ້າຖອນເງິນ', WD_DONE: 'ຖອນແລ້ວ',
  CANCEL: 'ຍົກເລີກ',
};
const SHEAD = ['ເລກລາຍການ', 'ເວລາ', 'ຊື່ລູກຄ້າ', 'ເບີໂທ', 'ປະເພດ', 'ຈຳນວນເງິນ (ກີບ)', 'ຄ່າທຳນຽມ (ກີບ)',
  'ລາຍການຄຳ', 'ນ້ຳໜັກ (g)', 'ສະລິບ', 'ເວລາແນບສະລິບ', 'ສະຖານະ', 'ຮັບເງິນຄືນທາງ', 'ໝາຍເຫດແອັດມິນ',
  'token', 'pin', 'ເວລາຢືນຢັນ', 'ຮູບສະລິບ', 'ສະລິບໂອນໃຫ້ລູກຄ້າ', 'ຜົນກວດສະລິບ'];   // ສະລິບໂອນໃຫ້ລູກຄ້າ: ແອັດມິນວາງຮູບ (ຮູບໃນຊ່ອງ) ຫຼື ລິ້ງ Drive ຫຼັງຈ່າຍເງິນຖອນ (Toby 28/12/2026)
// ⚠️ ອອມຄຳ ຖັນ V = ປຸ່ມ WhatsApp (ຖາມຢືນຢັນ / ແຈ້ງໂອນແລ້ວ / ແຈ້ງປັບຍອດ) · W = ✅ ກວດ BCEL ເອງ · X = 🔧 ໂອນບໍ່ຕົງ: ປັບຍອດຕາມສະລິບ (Toby 02/01/2027)
// ⚠️ ຖັນ U ຂອງຊີດ ອອມຄຳ = "💸 ຍອດທີ່ຕ້ອງໂອນໃຫ້ລູກຄ້າ" (ສູດ ARRAYFORMULA ໃນ U2 = ຈຳນວນເງິນ − ຄ່າທຳນຽມ ຂອງແຖວຖອນເງິນ, Toby 30/12/2026)
// ຖັນ V = "💬 ຖາມຢືນຢັນລູກຄ້າ WhatsApp" (ສູດ LET+ARRAYFORMULA ໃນ V2: ລິ້ງ wa.me ພ້ອມຂໍ້ຄວາມ ສຳລັບແຖວຖອນເງິນ/ແລກຄຳ, Toby 1/1/2027)
// ຖ້າເພີ່ມຫົວຖັນໃໝ່ໃນ SHEAD ຕ້ອງຍ້າຍຖັນ U, V ອອກກ່ອນ ບໍ່ດັ່ງນັ້ນຈະທັບກັນ · ສູດທັງສອງຈຳກັດແຖວດ້ວຍ COUNTA(A:A) ບໍ່ໃຫ້ແຖວໃໝ່ໄປລົງແຖວ 1001
const SCOL = Object.fromEntries(SHEAD.map((h, i) => [h, i + 1]));

function priceSheet_() {
  const ss = SpreadsheetApp.getActive();
  return ss.getSheetByName(CFG.PRICE_SHEET) || ss.getSheetByName(CFG.PRICE_SHEET_OLD);
}

function saveSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SAVE.SHEET);
  if (!sh) {
    sh = ss.insertSheet(SAVE.SHEET);
    sh.getRange(1, 1, 1, SHEAD.length).setValues([SHEAD]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
    sh.setFrozenRows(1);
    const rule = SpreadsheetApp.newDataValidation().requireValueInList(Object.values(SSTATUS), true).build();
    sh.getRange(2, SCOL['ສະຖານະ'], 3000, 1).setDataValidation(rule);
    sh.hideColumns(SCOL['token']);
    sh.hideColumns(SCOL['pin']);
  }
  if (sh.getMaxColumns() < SHEAD.length) sh.insertColumnsAfter(sh.getMaxColumns(), SHEAD.length - sh.getMaxColumns());
  const lastH = sh.getRange(1, SHEAD.length);
  if (String(lastH.getValue()) !== SHEAD[SHEAD.length - 1] || lastH.getBackground() !== '#6e1423') {
    lastH.setValue(SHEAD[SHEAD.length - 1]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
    sh.setColumnWidth(SHEAD.length, 160);
  }
  return sh;
}
// ວາງຮູບສະລິບ (ຮູບນ້ອຍຈາກແອັບ) ໃນຊ່ອງຂອງຊີດ ໃຫ້ກວດເບິ່ງໄດ້ເລີຍ ກົດຮູບເພື່ອຂະຫຍາຍ
function slipCell_(range, thumb, title) {
  try {
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(String(thumb || '')) || String(thumb).length > 400000) return;
    range.setValue(SpreadsheetApp.newCellImage().setSourceUrl(String(thumb)).setAltTextTitle(title || 'ສະລິບ').build());
    range.getSheet().setRowHeight(range.getRow(), 240); // ຮູບສະລິບໃຫຍ່ຂຶ້ນ ເຫັນຊັດ (Toby 30/12/2026, ເດີມ 90)
    if (range.getSheet().getColumnWidth(range.getColumn()) < 170) range.getSheet().setColumnWidth(range.getColumn(), 170);
  } catch (e) { console.warn('slipCell_: ' + e); }
}

function saveRows_() {
  const sh = saveSheet_(), last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, SHEAD.length).getValues().map((r, i) => {
    const g = h => r[SCOL[h] - 1];
    return {
      row: i + 2, id: g('ເລກລາຍການ'), time: g('ເວລາ'), name: g('ຊື່ລູກຄ້າ'), phone: String(g('ເບີໂທ')).replace(/^'/, ''),
      type: g('ປະເພດ'), amount: Number(g('ຈຳນວນເງິນ (ກີບ)')) || 0, fee: Number(g('ຄ່າທຳນຽມ (ກີບ)')) || 0,
      item: g('ລາຍການຄຳ'), grams: g('ນ້ຳໜັກ (g)'), slipAt: g('ເວລາແນບສະລິບ'), status: g('ສະຖານະ'),
      payout: g('ຮັບເງິນຄືນທາງ'), token: g('token'), pin: g('pin'), okAt: g('ເວລາຢືນຢັນ'), paySlip: !!g('ສະລິບໂອນໃຫ້ລູກຄ້າ'),
      slipUrl: String(g('ສະລິບ') || ''), check: String(g('ຜົນກວດສະລິບ') || ''), note: String(g('ໝາຍເຫດແອັດມິນ') || ''),
    };
  });
}

// ຍອດຄົງເຫຼືອ = ຝາກທີ່ຢືນຢັນແລ້ວ − ແລກຄຳ − ຖອນເງິນ (ທີ່ບໍ່ຍົກເລີກ)
function saveBalance_(rows) {
  const now = Date.now();
  let ok = 0, used = 0, pending = 0;
  rows.forEach(t => {
    if (t.type === STYPE.DEP) {
      if (t.status === SSTATUS.DEP_OK) ok += t.amount;
      else if (t.status === SSTATUS.DEP_CHECK) pending += t.amount;
      else if (t.status === SSTATUS.DEP_WAIT && !saveExpired_(t)) pending += t.amount;
    } else if (t.status !== SSTATUS.CANCEL) {
      used += t.amount;
    }
  });
  return { balance: ok - used, pending: pending, deposited: ok };
}

function saveRef_() {
  const items = items_();
  const ref = items.find(i => i.id === SAVE.CAP_ITEM);
  if (!ref) throw new Error('ລາຄາຄຳຍັງບໍ່ພ້ອມ ກະລຸນາລອງໃໝ່');
  return { items: items, cap: ref.price, perGram: ref.price / ref.grams,
           at: Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm') };
}

function saveNewId_(rows) {
  const prefix = 'SAV-' + Utilities.formatDate(new Date(), CFG.TZ, 'yyyyMMdd') + '-';
  let n = 0;
  rows.forEach(t => { const s = String(t.id); if (s.indexOf(prefix) === 0) n = Math.max(n, Number(s.slice(prefix.length)) || 0); });
  return prefix + ('000' + (n + 1)).slice(-4);
}

// ກວດ PIN ຂອງບັນຊີ (ເບີໂທ). ຄືນລາຍການທັງໝົດຂອງເບີນີ້
function saveAuth_(phone, pin, allowNew) {
  const p8 = phone8_(phone);
  if (p8.length < 8) throw new Error('ເບີໂທບໍ່ຖືກຕ້ອງ');
  if (!/^[0-9]{6}$/.test(String(pin || ''))) throw new Error('ລະຫັດ PIN ຕ້ອງເປັນຕົວເລກ 6 ໂຕ');
  const cache = CacheService.getScriptCache(), key = 'sfail_' + p8;
  const fails = Number(cache.get(key) || 0);
  if (fails >= 5) throw new Error('ໃສ່ PIN ຜິດຫຼາຍເທື່ອ ກະລຸນາລໍຖ້າ 15 ນາທີ ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747');
  loginGate_();
  const all = saveRows_();
  const mine = all.filter(t => phone8_(t.phone) === p8);
  const h = pinHash_(p8, pin);
  if (mine.length && mine[0].pin !== h) {
    cache.put(key, String(fails + 1), 900); loginFail_();
    throw new Error('PIN ບໍ່ຖືກຕ້ອງ (ເບີນີ້ມີບັນຊີແລ້ວ ໃຊ້ PIN ທີ່ຕັ້ງຄັ້ງທຳອິດ)');
  }
  if (!mine.length && !allowNew) {
    cache.put(key, String(fails + 1), 900); loginFail_();
    throw new Error('ບໍ່ພົບບັນຊີຂອງເບີນີ້');
  }
  // ເບີທີ່ເປັນສະມາຊິກ ຫຼື ເຄີຍອອມເປັນນ້ຳໜັກແລ້ວ: ຕ້ອງໃຊ້ PIN ດຽວກັນ
  if (!mine.length) {
    const known = knownPin_(p8);
    if (known && known !== h) {
      cache.put(key, String(fails + 1), 900); loginFail_();
      throw new Error('PIN ບໍ່ຖືກຕ້ອງ (ເບີນີ້ເປັນສະມາຊິກແລ້ວ ໃຊ້ PIN ເດີມ)');
    }
  }
  cache.remove(key);
  return { all: all, mine: mine, hash: h };
}

// ລາຍການຝາກທີ່ບໍ່ໄດ້ໂອນພາຍໃນ 24 ຊົ່ວໂມງ = ໝົດເວລາໂອນ
function saveExpired_(t) { return t.type === STYPE.DEP && t.status === SSTATUS.DEP_WAIT && t.time instanceof Date && Date.now() - t.time.getTime() > SAVE.PAY_MINUTES * 60000; }
function saveLateOk_(t) { return t.time instanceof Date && Date.now() - t.time.getTime() < SAVE.SLIP_HOURS * 3600000; }
function savePublic_(t) {
  const f = d => (d instanceof Date) ? Utilities.formatDate(d, CFG.TZ, 'dd/MM/yyyy HH:mm') : '';
  return { id: t.id, time: f(t.time), type: t.type, amount: t.amount, fee: t.fee, item: t.item || '',
           grams: t.grams || '', status: saveExpired_(t) ? 'ໝົດເວລາໂອນ' : t.status, slipAt: f(t.slipAt), okAt: f(t.okAt), payout: t.payout || '',
           name: t.name, timeMs: (t.time instanceof Date) ? t.time.getTime() : 0,
           phone: t.phone.length > 4 ? t.phone.slice(0, -4).replace(/[0-9]/g, '•') + t.phone.slice(-4) : t.phone,
           jewelry: String(t.item || '').indexOf('ຮູບປະພັນ') >= 0, pickup: 'ບໍ່ຈຳກັດເວລາ', paySlip: !!t.paySlip };
}

// ລູກຄ້າເບິ່ງສະລິບທີ່ຮ້ານໂອນໃຫ້ (ຖອນເງິນ): ອ່ານຈາກຊ່ອງ "ສະລິບໂອນໃຫ້ລູກຄ້າ" — ຮູບໃນຊ່ອງ ຫຼື ລິ້ງ Drive
function savePaySlip_(b) {
  const a = saveAuth_(b.phone, b.pin, false);
  const t = a.mine.find(x => x.id === String(b.id || ''));
  if (!t) throw new Error('ບໍ່ພົບລາຍການ');
  const v = saveSheet_().getRange(t.row, SCOL['ສະລິບໂອນໃຫ້ລູກຄ້າ']).getValue();
  if (!v) throw new Error('ຮ້ານຍັງບໍ່ໄດ້ແນບສະລິບ');
  let blob = null;
  try {
    if (typeof v === 'object' && v.getContentUrl) {
      const u = v.getContentUrl() || v.getUrl();
      blob = UrlFetchApp.fetch(u, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getBlob();
    } else {
      const id = (String(v).match(/[-\w]{25,}/) || [])[0];
      if (id) blob = DriveApp.getFileById(id).getBlob();
      else if (/^https?:\/\//.test(String(v))) blob = UrlFetchApp.fetch(String(v)).getBlob();
    }
  } catch (e) { console.warn('savePaySlip_', e); }
  if (!blob) throw new Error('ເປີດຮູບສະລິບບໍ່ໄດ້ ກະລຸນາທັກແອັດມິນ WhatsApp 020 9717 0747');
  return { image: 'data:' + (blob.getContentType() || 'image/jpeg') + ';base64,' + Utilities.base64Encode(blob.getBytes()) };
}

// ໜ້າບັນຊີ: ຍອດ + ທຽບນ້ຳໜັກປະມານ + ປະຫວັດ
function saveAccount_(b) {
  const a = saveAuth_(b.phone, b.pin, false);
  const ref = saveRef_(), bal = saveBalance_(a.mine);
  return {
    name: a.mine[a.mine.length - 1].name, balance: bal.balance, pending: bal.pending,
    cap: ref.cap, perGram: ref.perGram, priceAt: ref.at, feePct: SAVE.FEE_PCT, feeMin: SAVE.FEE_MIN,
    items: ref.items.map(i => ({ id: i.id, name: i.name, grams: i.grams, kind: i.kind, price: i.price })),
    txs: a.mine.slice().reverse().map(t => Object.assign(savePublic_(t),
      ((t.type === STYPE.DEP && (t.status === SSTATUS.DEP_WAIT || t.status === SSTATUS.DEP_EXP || t.status === SSTATUS.DEP_CHECK) && saveLateOk_(t)) || t.type === STYPE.RED) ? { t: t.token } : {})),
  };
}

// ສ້າງລາຍການຝາກ
function saveDeposit_(b) {
  saveGate_();
  const name = text_(b.name, 80), phone = clean_(b.phone, 30);
  const amount = Math.round(Number(b.amount));
  if (!(amount >= SAVE.MIN && amount <= SAVE.MAX && amount % SAVE.STEP === 0)) throw new Error('ຍອດຝາກຕ້ອງຢູ່ລະຫວ່າງ 100,000 – 5,000,000 ກີບ (ຫົວໜ່ວຍພັນກີບ)');
  if (!/^[0-9+ ()-]{8,20}$/.test(phone)) throw new Error('ເບີໂທບໍ່ຖືກຕ້ອງ');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const a = saveAuth_(phone, b.pin, true);
    const nm = name || (a.mine.length ? a.mine[a.mine.length - 1].name : '');
    if (!nm) throw new Error('ກະລຸນາໃສ່ຊື່');
    // ມີລາຍການຝາກທີ່ຍັງບໍ່ທັນແນບສະລິບ (ຍັງບໍ່ໝົດ 15 ນາທີ) ຍອດເທົ່າກັນ → ໃຊ້ລາຍການເກົ່າ ບໍ່ສ້າງຊ້ຳ (Toby 28/12/2026)
    // ຍອດຕ່າງ → ສ້າງໃໝ່ ແລະ ບໍ່ຍົກເລີກອັນເກົ່າ: ລູກຄ້າອາດໂອນແລ້ວແຕ່ຍັງບໍ່ແນບສະລິບ (ເກີດຂຶ້ນແທ້ 29/12/2026) · ອັນເກົ່າໝົດເວລາເອງ ແລະ ຍັງແນບສະລິບຊ້າໄດ້ 24 ຊມ
    const open = a.mine.filter(x => x.type === STYPE.DEP && x.status === SSTATUS.DEP_WAIT && !saveExpired_(x));
    const same = open.find(x => x.amount === amount);
    if (same) return { id: same.id, t: same.token, amount: same.amount, name: same.name, perGram: saveRef_().perGram, priceAt: saveRef_().at, reused: true };
    const ref = saveRef_(), bal = saveBalance_(a.mine);
    if (bal.balance + bal.pending + amount > ref.cap) {
      const room = Math.max(0, Math.floor((ref.cap - bal.balance - bal.pending) / SAVE.STEP) * SAVE.STEP);
      throw new Error('ຍອດເງິນສູງສຸດບໍ່ເກີນລາຄາຄຳ 1 ບາດ (' + ref.cap.toLocaleString('en-US') + ' ກີບ) · ຕອນນີ້ຝາກເພີ່ມໄດ້ອີກ ' +
        room.toLocaleString('en-US') + ' ກີບ' + (room < SAVE.MIN ? ' — ແລກເປັນຄຳກ່ອນ ແລ້ວຄ່ອຍຝາກຕໍ່' : ''));
    }
    const id = saveNewId_(a.all), token = Utilities.getUuid().replace(/-/g, '');
    const row = new Array(SHEAD.length).fill('');
    row[SCOL['ເລກລາຍການ'] - 1] = id; row[SCOL['ເວລາ'] - 1] = new Date();
    row[SCOL['ຊື່ລູກຄ້າ'] - 1] = nm; row[SCOL['ເບີໂທ'] - 1] = "'" + phone;
    row[SCOL['ປະເພດ'] - 1] = STYPE.DEP; row[SCOL['ຈຳນວນເງິນ (ກີບ)'] - 1] = amount; row[SCOL['ຄ່າທຳນຽມ (ກີບ)'] - 1] = 0;
    row[SCOL['ສະຖານະ'] - 1] = SSTATUS.DEP_WAIT; row[SCOL['token'] - 1] = token; row[SCOL['pin'] - 1] = a.hash;
    saveSheet_().appendRow(row);
    return { id: id, t: token, amount: amount, name: nm, perGram: ref.perGram, priceAt: ref.at };
  } finally {
    lock.releaseLock();
  }
}

// ກັນສະລິບຊ້ຳ (Toby 28/12/2026): ຮູບສະລິບດຽວກັນ ແນບໄດ້ກັບລາຍການດຽວເທົ່ານັ້ນ (ທັງບິນອອມນ້ຳໜັກ ແລະ ອອມເປັນເງິນ)
// ເກັບລາຍນິ້ວມືຮູບ (MD5) ໄວ້ໃນ Script Properties ຊື່ SLIPH_<hash> = ເລກລາຍການ
function slipHash_(bytes) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, bytes).map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
}
function slipDupCheck_(hash, id) {
  const used = PropertiesService.getScriptProperties().getProperty('SLIPH_' + hash);
  if (used && used !== id) throw new Error('ສະລິບນີ້ເຄີຍແນບກັບລາຍການ ' + used + ' ແລ້ວ · 1 ສະລິບ ໃຊ້ໄດ້ກັບ 1 ລາຍການເທົ່ານັ້ນ · ຖ້າໂອນເງິນແຍກອີກຄັ້ງ ກະລຸນາແນບສະລິບຂອງການໂອນຄັ້ງນັ້ນ ຫຼື ທັກ WhatsApp 020 9717 0747');
}
function slipDupSave_(hash, id) {
  try { PropertiesService.getScriptProperties().setProperty('SLIPH_' + hash, id); } catch (e) { console.warn('slipDupSave_', e); }
}

function saveFind_(id, token) {
  const t = saveRows_().find(x => x.id === String(id || '') && x.token === String(token || '') && token);
  if (!t) throw new Error('ບໍ່ພົບລາຍການ');
  return t;
}

// ແນບສະລິບການຝາກ
function saveSlip_(b) {
  const t = saveFind_(b.id, b.t);
  if (t.type !== STYPE.DEP || (t.status !== SSTATUS.DEP_WAIT && t.status !== SSTATUS.DEP_EXP && t.status !== SSTATUS.DEP_CHECK))
    throw new Error('ລາຍການນີ້ແນບສະລິບບໍ່ໄດ້ແລ້ວ (ສະຖານະ: ' + t.status + ') ຖ້າໂອນເງິນແລ້ວ ກະລຸນາສົ່ງສະລິບທາງ WhatsApp 020 9717 0747');
  if (t.time instanceof Date && Date.now() - t.time.getTime() > SAVE.SLIP_HOURS * 3600000)
    throw new Error('ລາຍການນີ້ເກີນ 24 ຊົ່ວໂມງແລ້ວ ຖ້າໂອນເງິນແລ້ວ ກະລຸນາສົ່ງສະລິບທາງ WhatsApp 020 9717 0747');
  const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.image || ''));
  if (!m) throw new Error('ກະລຸນາແນບຮູບສະລິບ');
  const bytes = Utilities.base64Decode(m[3]);
  if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບໃຫຍ່ເກີນໄປ');
  const sh0 = slipHash_(bytes);
  slipDupCheck_(sh0, t.id);
  const file = folder_().createFile(Utilities.newBlob(bytes, m[1], t.id + '.' + (m[2] === 'jpeg' ? 'jpg' : m[2])));
  slipDupSave_(sh0, t.id);
  let chk = slipCheck_(Utilities.newBlob(bytes, m[1], t.id + '.jpg'), { id: t.id, amount: t.amount, from: laoTime_(t.time) });
  const sh = saveSheet_();
  sh.getRange(t.row, SCOL['ຜົນກວດສະລິບ']).setValue(chk.text);
  if (t.type === STYPE.DEP && fixAmt_(chk.text)) fixTick_(sh, t.row);
  sh.getRange(t.row, SCOL['ສະລິບ']).setValue(file.getUrl());
  slipCell_(sh.getRange(t.row, SCOL['ຮູບສະລິບ']), b.thumb, t.id);
  stamp_(sh.getRange(t.row, SCOL['ເວລາແນບສະລິບ']));
  const late = saveExpired_(t);
  sh.getRange(t.row, SCOL['ສະຖານະ']).setValue(SSTATUS.DEP_CHECK);
  if (late) { const nc = sh.getRange(t.row, SCOL['ໝາຍເຫດແອັດມິນ']); nc.setValue(('⚠️ ແນບສະລິບຫຼັງໝົດເວລາ ' + SAVE.PAY_MINUTES + ' ນາທີ ກວດເວລາໂອນໃນສະລິບ ' + (nc.getValue() || '')).trim()); }
  const warn = othersWarn_(t.phone, t.id, t.amount);
  if (warn) { const nc = sh.getRange(t.row, SCOL['ໝາຍເຫດແອັດມິນ']); nc.setValue(((nc.getValue() || '') + ' ' + warn).trim()); }
  if (autoTry_('save', sh, t.row, chk, t.amount, late)) chk = autoChk_(chk);
  const body = chk.text + '\n' + (warn ? warn + '\n' : '') + (late ? '⚠️ ແນບສະລິບຫຼັງໝົດເວລາ ກວດເວລາໂອນ\n' : '') + 'ອອມເປັນເງິນ: ລາຍການຝາກໃໝ່ ລໍຖ້າກວດເງິນ\n\nເລກລາຍການ: ' + t.id + '\nລູກຄ້າ: ' + t.name + ' ' + t.phone +
    '\nຍອດຝາກ: ' + t.amount.toLocaleString('en-US') + ' ກີບ\nສະລິບ: ' + file.getUrl() +
    '\n\nກວດເງິນເຂົ້າໃນແອັບທະນາຄານ ໃຫ້ຕົງຍອດ ແລ້ວປ່ຽນສະຖານະໃນຊີດ "' + SAVE.SHEET + '" ເປັນ "' + SSTATUS.DEP_OK + '"';
  whatsapp_(chk.short + '\n' + (warn ? '⚠️ ລູກຄ້າມີລາຍການອື່ນຄ້າງ ກວດຍອດໃຫ້ຕົງ\n' : '') + (late ? '⚠️ ແນບສະລິບຫຼັງໝົດເວລາ\n' : '') + 'ອອມເປັນເງິນ: ລາຍການຝາກໃໝ່ ລໍຖ້າກວດເງິນ: ' + t.id + '\nເບິ່ງລາຍລະອຽດໃນອີເມວ ຫຼື ຊີດ "' + SAVE.SHEET + '"');
  slipMail_({ id: t.id, name: t.name, phone: t.phone, amount: t.amount, item: 'ອອມເປັນເງິນ', late: late, url: file.getUrl(), body: body, chk: chk,
    img: Utilities.newBlob(bytes, m[1], t.id + '.' + (m[2] === 'jpeg' ? 'jpg' : m[2])), todo: 'ຊີດ "' + SAVE.SHEET + '" → "' + SSTATUS.DEP_OK + '"' });
  return savePublic_(saveFind_(b.id, b.t));
}

// ແລກເປັນຄຳ (ລາຄາ ณ ເວລານີ້)
function saveRedeem_(b) {
  sellGate_();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const a = saveAuth_(b.phone, b.pin, false);
    const ref = saveRef_(), bal = saveBalance_(a.mine);
    const item = ref.items.find(i => i.id === b.item);
    if (!item) throw new Error('ບໍ່ພົບລາຍການຄຳນີ້');
    if (item.price > bal.balance) throw new Error('ຍອດເງິນບໍ່ພໍ: ' + item.name + ' ລາຄາ ' + item.price.toLocaleString('en-US') +
      ' ກີບ · ຍອດທີ່ຢືນຢັນແລ້ວ ' + bal.balance.toLocaleString('en-US') + ' ກີບ');
    const id = saveNewId_(a.all), token = Utilities.getUuid().replace(/-/g, '');
    const last = a.mine[a.mine.length - 1];
    const row = new Array(SHEAD.length).fill('');
    row[SCOL['ເລກລາຍການ'] - 1] = id; row[SCOL['ເວລາ'] - 1] = new Date();
    row[SCOL['ຊື່ລູກຄ້າ'] - 1] = last.name; row[SCOL['ເບີໂທ'] - 1] = "'" + last.phone;
    row[SCOL['ປະເພດ'] - 1] = STYPE.RED; row[SCOL['ຈຳນວນເງິນ (ກີບ)'] - 1] = item.price; row[SCOL['ຄ່າທຳນຽມ (ກີບ)'] - 1] = 0;
    row[SCOL['ລາຍການຄຳ'] - 1] = item.name; row[SCOL['ນ້ຳໜັກ (g)'] - 1] = item.grams;
    row[SCOL['ສະຖານະ'] - 1] = SSTATUS.RED_WAIT; row[SCOL['token'] - 1] = token; row[SCOL['pin'] - 1] = a.hash;
    saveSheet_().appendRow(row);
    saveNotify_(autoWarn_(last.phone) + 'ອອມເປັນເງິນ: ລູກຄ້າແລກເປັນຄຳ\n\nເລກລາຍການ: ' + id + '\nລູກຄ້າ: ' + last.name + ' ' + last.phone +
      '\nລາຍການ: ' + item.name + '\nລາຄາ ณ ເວລາແລກ: ' + item.price.toLocaleString('en-US') + ' ກີບ (ຫັກຈາກຍອດເງິນແລ້ວ)' +
      '\n\nລູກຄ້າມາຮັບທີ່ຮ້ານ ແລ້ວປ່ຽນສະຖານະເປັນ "' + SSTATUS.RED_DONE + '"');
    return { tx: savePublic_(saveRows_().find(x => x.id === id)), t: token, balance: bal.balance - item.price };
  } finally {
    lock.releaseLock();
  }
}

// ຖອນເງິນ (ຫັກຄ່າທຳນຽມ)
function saveWithdraw_(b) {
  saveGate_('ຖອນເງິນອອມ');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const a = saveAuth_(b.phone, b.pin, false);
    const bal = saveBalance_(a.mine);
    const amount = Math.round(Number(b.amount));
    const fee = saveFee_(amount);
    if (!(amount > fee)) throw new Error('ຍອດຖອນຕ້ອງຫຼາຍກວ່າຄ່າທຳນຽມ ' + fee.toLocaleString('en-US') + ' ກີບ');
    if (amount > bal.balance) throw new Error('ຍອດທີ່ຢືນຢັນແລ້ວມີ ' + bal.balance.toLocaleString('en-US') + ' ກີບ');
    // ຖອນແບບໂອນ: ລູກຄ້າແນບຮູບ QR ບັນຊີທະນາຄານຂອງຕົນ (Toby 27/12/2026) · ຮຸ່ນເກົ່າທີ່ພິມເລກບັນຊີ ຍັງໃຊ້ໄດ້
    const id = saveNewId_(a.all), token = Utilities.getUuid().replace(/-/g, '');
    let qrUrl = '';
    if (b.method === 'transfer') {
      const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.qr || ''));
      if (m) {
        const bytes = Utilities.base64Decode(m[3]);
        if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບ QR ໃຫຍ່ເກີນໄປ');
        qrUrl = folder_().createFile(Utilities.newBlob(bytes, m[1], id + '-QR.' + (m[2] === 'jpeg' ? 'jpg' : m[2]))).getUrl();
      } else if (clean_(b.account, 120).length < 6) throw new Error('ກະລຸນາແນບຮູບ QR ບັນຊີທະນາຄານຂອງທ່ານ');
    }
    const note = text_(b.account, 120);
    const how = b.method === 'transfer' ? 'ໂອນເຂົ້າບັນຊີ' + (qrUrl ? ' (QR): ' + qrUrl : ': ' + note) + (qrUrl && note ? ' · ' + note : '') : 'ຮັບເງິນສົດທີ່ຮ້ານ';
    const last = a.mine[a.mine.length - 1];
    const row = new Array(SHEAD.length).fill('');
    row[SCOL['ເລກລາຍການ'] - 1] = id; row[SCOL['ເວລາ'] - 1] = new Date();
    row[SCOL['ຊື່ລູກຄ້າ'] - 1] = last.name; row[SCOL['ເບີໂທ'] - 1] = "'" + last.phone;
    row[SCOL['ປະເພດ'] - 1] = STYPE.WD; row[SCOL['ຈຳນວນເງິນ (ກີບ)'] - 1] = amount; row[SCOL['ຄ່າທຳນຽມ (ກີບ)'] - 1] = fee;
    row[SCOL['ສະຖານະ'] - 1] = SSTATUS.WD_WAIT; row[SCOL['ຮັບເງິນຄືນທາງ'] - 1] = how;
    row[SCOL['token'] - 1] = token; row[SCOL['pin'] - 1] = a.hash;
    const wsh = saveSheet_();
    wsh.appendRow(row);
    if (qrUrl && b.qrThumb) slipCell_(wsh.getRange(wsh.getLastRow(), SCOL['ຮູບສະລິບ']), b.qrThumb, id + ' QR');
    saveNotify_(autoWarn_(last.phone) + 'ອອມເປັນເງິນ: ລູກຄ້າຂໍຖອນເງິນ\n\nເລກລາຍການ: ' + id + '\nລູກຄ້າ: ' + last.name + ' ' + last.phone +
      '\nຫັກຈາກຍອດເງິນ: ' + amount.toLocaleString('en-US') + ' ກີບ\nຄ່າທຳນຽມ: ' + fee.toLocaleString('en-US') +
      ' ກີບ\nຕ້ອງຈ່າຍໃຫ້ລູກຄ້າ: ' + (amount - fee).toLocaleString('en-US') + ' ກີບ\nທາງ: ' + how +
      '\n\nຈ່າຍແລ້ວ ປ່ຽນສະຖານະເປັນ "' + SSTATUS.WD_DONE + '" ແລະ ວາງຮູບສະລິບໃນຊ່ອງ "ສະລິບໂອນໃຫ້ລູກຄ້າ" (ແຊກ → ຮູບພາບ → ຮູບພາບໃນເຊລ) ລູກຄ້າຈະເຫັນໃນແອັບ');
    return { tx: savePublic_(saveRows_().find(x => x.id === id)), balance: bal.balance - amount };
  } finally {
    lock.releaseLock();
  }
}

function saveNotify_(body) {
  whatsapp_(body.split('\n')[0] + '\nເບິ່ງລາຍລະອຽດໃນອີເມວ ຫຼື ຊີດ "' + SAVE.SHEET + '"');
  const to = CFG.NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  if (to) { try { MailApp.sendEmail(to, body.split('\n')[0], body); } catch (err) {} }
}


// ---------- ໂປຣໄຟລ໌ລູກຄ້າ (ເບີໂທ + PIN): ບິນສັ່ງຊື້ ແລະ ບັນຊີເງິນເກົ່າ ໃນບ່ອນດຽວ ----------
// ຄຳຂໍລຶບບັນຊີ (ແອັບ ແລະ ໜ້າ delete-account.html): ກວດເບີໂທ + PIN ກ່ອນ ແລ້ວບັນທຶກໃນຊີດ ແລະ ແຈ້ງແອັດມິນ
// ແອັດມິນລຶບຂໍ້ມູນສ່ວນຕົວ (ບ້ານ ເມືອງ ແຂວງ ວັນເກີດ ຮູບ PIN) ພາຍໃນ 30 ມື້ ເກັບໄວ້ແຕ່ຂໍ້ມູນບິນທີ່ຕ້ອງເກັບຕາມກົດໝາຍ
function deleteRequest_(b) {
  const prof = profile_(b);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('ຄຳຂໍລຶບບັນຊີ');
  if (!sh) { sh = ss.insertSheet('ຄຳຂໍລຶບບັນຊີ'); sh.appendRow(['ເວລາຂໍ', 'ຊື່', 'ເບີໂທ', 'ຈຳນວນບິນ', 'ສະຖານະ']); sh.setFrozenRows(1); }
  const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
  sh.appendRow([when, prof.name || '', "'" + String(b.phone || ''), (prof.orders || []).length, 'ລໍຖ້າລຶບ']);
  const text = 'ຄຳຂໍລຶບບັນຊີ\nລູກຄ້າ: ' + (prof.name || '') + ' ' + b.phone + '\nເວລາ: ' + when +
    '\n\nລຶບຂໍ້ມູນສ່ວນຕົວໃນຊີດ "' + CFG.ORDER_SHEET + '" (ວັນເກີດ ບ້ານ ເມືອງ ແຂວງ ຮູບ pin) ພາຍໃນ 30 ມື້ ແລ້ວປ່ຽນສະຖານະໃນຊີດ "ຄຳຂໍລຶບບັນຊີ" ເປັນ "ລຶບແລ້ວ"';
  whatsapp_('ມີຄຳຂໍລຶບບັນຊີໃໝ່ ເບິ່ງລາຍລະອຽດໃນອີເມວ ຫຼື ຊີດ "ຄຳຂໍລຶບບັນຊີ"');
  const to = CFG.NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  if (to) { try { MailApp.sendEmail(to, 'ຄຳຂໍລຶບບັນຊີ ' + b.phone, text); } catch (err) {} }
  return {};
}

// ---------- ສະມາຊິກ: ສະໝັກໃນແອັບໄດ້ ໂດຍບໍ່ຕ້ອງອອມຄຳກ່ອນ (21/12/2026) ----------
const MEMBER = { SHEET: 'ສະມາຊິກ' };
const MHEAD = ['ວັນທີສະໝັກ', 'ຊື່ລູກຄ້າ', 'ເບີໂທ', 'pin', 'ຮູບໃບໜ້າ', 'ວັນເດືອນປີເກີດ', 'ບ້ານ', 'ເມືອງ', 'ແຂວງ', 'ເບີໂທອື່ນ', 'ຮູບໂປຣໄຟລ໌']; // 25/12/2026 ຖາມວັນເກີດ ແລະ ທີ່ຢູ່ ຕອນສະໝັກ
function memberSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(MEMBER.SHEET);
  if (!sh) {
    sh = ss.insertSheet(MEMBER.SHEET);
    sh.getRange(1, 1, 1, MHEAD.length).setValues([MHEAD]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
    sh.setFrozenRows(1);
    sh.hideColumns(4);
  }
  const lc = sh.getLastColumn();
  if (lc < MHEAD.length) sh.getRange(1, lc + 1, 1, MHEAD.length - lc).setValues([MHEAD.slice(lc)]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
  return sh;
}
// ຮູບໃບໜ້າ (ເຊວຟີ) ເກັບໃນ Drive ໂຟນເດີ "ຮູບໃບໜ້າລູກຄ້າ Litpasong" ໃຫ້ພະນັກງານທຽບຕອນມາຮັບຄຳ (ບໍ່ແມ່ນ KYC)
function saveFace_(p8, dataUrl) {
  const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m) throw new Error('ກະລຸນາຖ່າຍຮູບໃບໜ້າ');
  const bytes = Utilities.base64Decode(m[3]);
  if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບໃຫຍ່ເກີນໄປ');
  const it = DriveApp.getFoldersByName('ຮູບໃບໜ້າລູກຄ້າ Litpasong');
  const fd = it.hasNext() ? it.next() : DriveApp.createFolder('ຮູບໃບໜ້າລູກຄ້າ Litpasong');
  return fd.createFile(Utilities.newBlob(bytes, m[1], p8 + '-face-' + Utilities.formatDate(new Date(), CFG.TZ, 'yyyyMMdd-HHmmss') + '.jpg')).getUrl();
}
function driveData_(url) {
  const id = (/\/d\/([\w-]+)/.exec(String(url || '')) || /id=([\w-]+)/.exec(String(url || '')) || [])[1];
  if (!id) return '';
  try { const b = DriveApp.getFileById(id).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()); } catch (e) { return ''; }
}
// ຮູບໂປຣໄຟລ໌ (Toby 28/12/2026): ຄ່າເລີ່ມຕົ້ນ = ຮູບໃບໜ້າຢືນຢັນຕົວຕົນ · ລູກຄ້າປ່ຽນເປັນຮູບອື່ນໄດ້ ແຕ່ຮູບຢືນຢັນຕົວຕົນຍັງເກັບແຍກໄວ້
function memberAvatarGet_(b) {
  const p8 = custAuth_(b.phone, b.pin), m = memberOf_(p8);
  const face = m && m.face ? m.face : '', av = m && m.avatar ? m.avatar : '';
  return { avatar: driveData_(av || face), custom: !!av, hasFace: !!face };
}
function memberAvatarSet_(b) {
  const p8 = custAuth_(b.phone, b.pin), m = memberOf_(p8);
  if (!m || !m.face) throw new Error('ກະລຸນາຖ່າຍຮູບຢືນຢັນຕົວຕົນ (ຮູບໃບໜ້າ) ກ່ອນ');
  let url = '';
  if (b.image) {
    const x = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.image));
    if (!x) throw new Error('ຮູບບໍ່ຖືກຕ້ອງ');
    const bytes = Utilities.base64Decode(x[3]);
    if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບໃຫຍ່ເກີນໄປ');
    const it = DriveApp.getFoldersByName('ຮູບໂປຣໄຟລ໌ລູກຄ້າ Litpasong');
    const fd = it.hasNext() ? it.next() : DriveApp.createFolder('ຮູບໂປຣໄຟລ໌ລູກຄ້າ Litpasong');
    url = fd.createFile(Utilities.newBlob(bytes, x[1], p8 + '-avatar-' + Utilities.formatDate(new Date(), CFG.TZ, 'yyyyMMdd-HHmmss') + '.jpg')).getUrl();
  }
  if (m.avatar) driveTrash_(m.avatar);
  memberSheet_().getRange(m.row, MHEAD.indexOf('ຮູບໂປຣໄຟລ໌') + 1).setValue(url);
  return memberAvatarGet_(b);
}
function faceUrl_(p8) { const m = memberOf_(p8); return m && m.face ? m.face : ''; }
function memberFace_(b) {
  const p8 = custAuth_(b.phone, b.pin);
  const url = saveFace_(p8, b.image);
  const m = memberOf_(p8), sh = memberSheet_();
  if (m) sh.getRange(m.row, 5).setValue(url);
  else {
    const acc = accountOf_(p8);
    sh.appendRow([Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm'), acc.name, "'" + (acc.phone || p8), knownPin_(p8), url]);
  }
  return { hasFace: true };
}
function memberOf_(p8) {
  const sh = memberSheet_(), last = sh.getLastRow();
  if (last < 2) return null;
  const rows = sh.getRange(2, 1, last - 1, MHEAD.length).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    if (phone8_(rows[i][2]) === p8) return { row: i + 2, name: String(rows[i][1]), phone: String(rows[i][2]).replace(/^'/, ''), pin: rows[i][3], face: String(rows[i][4] || ''), avatar: String(rows[i][10] || ''),
      dob: rows[i][5] instanceof Date ? Utilities.formatDate(rows[i][5], CFG.TZ, 'dd/MM/yyyy') : String(rows[i][5] || '').replace(/^'/, ''), village: String(rows[i][6] || ''), district: String(rows[i][7] || ''), province: String(rows[i][8] || ''), phone2: String(rows[i][9] || '').replace(/^'/, '') };
  }
  return null;
}
// PIN ຂອງເບີນີ້ (ສະມາຊິກ, ບິນ ຫຼື ບັນຊີອອມເງິນ) ທີ່ມີຢູ່ແລ້ວ; ບໍ່ມີ = ''
function knownPin_(p8) {
  const m = memberOf_(p8);
  if (m && m.pin) return m.pin;
  const sh = orders_(), last = sh.getLastRow();
  if (last > 1) {
    const rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
    for (let i = rows.length - 1; i >= 0; i--) if (phone8_(rows[i][COL['ເບີໂທ'] - 1]) === p8 && rows[i][COL['pin'] - 1]) return rows[i][COL['pin'] - 1];
  }
  const sv = saveRows_().filter(t => phone8_(t.phone) === p8 && t.pin);
  return sv.length ? sv[sv.length - 1].pin : '';
}
// ວັນເກີດ (yyyy-mm-dd) ແລະ ທີ່ຢູ່ ທີ່ລູກຄ້າໃສ່ → ແຖວໃນຊີດ (ວັນເກີດເກັບເປັນ dd/mm/yyyy)
function memberInfo_(b) {
  const dob = String(b.dob || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || dob < '1900-01-01' || dob > Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd')) throw new Error('ກະລຸນາໃສ່ວັນເດືອນປີເກີດໃຫ້ຖືກຕ້ອງ');
  const village = text_(b.village, 60), district = text_(b.district, 60), province = text_(b.province, 60);
  if (!village || !district || !province) throw new Error('ກະລຸນາໃສ່ທີ່ຢູ່ ບ້ານ ເມືອງ ແຂວງ ໃຫ້ຄົບ');
  const d = dob.split('-');
  return { dob: dob, cells: ["'" + d[2] + '/' + d[1] + '/' + d[0], village, district, province] };
}
// ໜ້າ "ຂໍ້ມູນສ່ວນຕົວ" ໃນແອັບ: ລູກຄ້າເບິ່ງ ແລະ ແກ້ ຊື່ ນາມສະກຸນ ວັນເກີດ ທີ່ຢູ່ ເບີໂທອື່ນ (25/12/2026)
// ເບີໂທທີ່ໃຊ້ເຂົ້າລະບົບ ແກ້ບໍ່ໄດ້ (ເປັນກະແຈຂອງບິນ ເງິນອອມ ແລະ ແຕ້ມ) · ບັນທຶກໃນຊີດ "ສະມາຊິກ" · ບິນເກົ່າບໍ່ປ່ຽນ
function memberGetInfo_(b) {
  const p8 = custAuth_(b.phone, b.pin);
  const m = memberOf_(p8), h = knownPin_(p8);
  const prev = (m && m.village) ? null : prevCustomer_(b.phone, b.pin);
  const acc = accountOf_(p8);
  const name = (m && m.name) || acc.name || '', sp = name.indexOf(' ');
  let dob = '';
  const src = (m && m.dob) ? m.dob : '';
  const dm = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(src);
  if (dm) dob = dm[3] + '-' + ('0' + dm[2]).slice(-2) + '-' + ('0' + dm[1]).slice(-2); else if (prev) dob = prev.dob || '';
  return { info: {
    first: sp > 0 ? name.slice(0, sp) : name, last: sp > 0 ? name.slice(sp + 1) : '',
    phone: acc.phone || (m && m.phone) || p8, dob: dob,
    village: (m && m.village) || (prev && prev.village) || '', district: (m && m.district) || (prev && prev.district) || '',
    province: (m && m.province) || (prev && prev.province) || '', phone2: (m && m.phone2) || '' } };
}
function memberSetInfo_(b) {
  const p8 = custAuth_(b.phone, b.pin);
  const inf = memberInfo_(b);
  const first = text_(b.first, 40), last = text_(b.last, 40);
  if (!first || !last) throw new Error('ກະລຸນາໃສ່ຊື່ ແລະ ນາມສະກຸນ');
  const phone2 = clean_(b.phone2, 30);
  if (phone2 && (!/^[0-9+ ()-]{8,20}$/.test(phone2) || phone8_(phone2).length < 8)) throw new Error('ເບີໂທອື່ນບໍ່ຖືກຕ້ອງ');
  const name = first + ' ' + last;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = memberSheet_(), m = memberOf_(p8);
    if (m) {
      sh.getRange(m.row, 2).setValue(name);
      sh.getRange(m.row, 6, 1, 5).setValues([inf.cells.concat([phone2 ? "'" + phone2 : ''])]);
    } else {
      const acc = accountOf_(p8);
      sh.appendRow([Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm'), name, "'" + (acc.phone || p8), knownPin_(p8), ''].concat(inf.cells, [phone2 ? "'" + phone2 : '']));
    }
  } finally { lock.releaseLock(); }
  return { name: name, hasInfo: true };
}
function hasInfo_(p8) {
  const m = memberOf_(p8);
  if (m && m.village) return true;
  const sh = orders_(), last = sh.getLastRow();
  if (last < 2) return false;
  const rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
  return rows.some(r => phone8_(r[COL['ເບີໂທ'] - 1]) === p8 && r[COL['ບ້ານ'] - 1]);
}
function register_(b) {
  loginGate_();
  const first = text_(b.first, 40), last = text_(b.last, 40), phone = clean_(b.phone, 30), pin = String(b.pin || '');
  if (!first || !last) throw new Error('ກະລຸນາໃສ່ຊື່ ແລະ ນາມສະກຸນ');
  if (!/^[0-9+ ()-]{8,20}$/.test(phone) || phone8_(phone).length < 8) throw new Error('ເບີໂທບໍ່ຖືກຕ້ອງ');
  if (!/^[0-9]{6}$/.test(pin)) throw new Error('ລະຫັດ PIN ຕ້ອງເປັນຕົວເລກ 6 ໂຕ');
  const inf = memberInfo_(b);
  if (weakPin_(pin, phone, inf.dob)) throw new Error('PIN ນີ້ເດົາງ່າຍເກີນໄປ (ເລກຊ້ຳ ເລກລຽງ ທ້າຍເບີໂທ ຫຼື ວັນເກີດ) ກະລຸນາຕັ້ງ PIN ໃໝ່');
  limit_('reg10', 20, 600, 'ຕອນນີ້ມີຄົນສະໝັກຫຼາຍ ກະລຸນາລອງໃໝ່ໃນ 10 ນາທີ');
  const p8 = phone8_(phone);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (knownPin_(p8)) throw new Error('ເບີນີ້ເປັນສະມາຊິກແລ້ວ ກົດ ເຂົ້າສູ່ລະບົບ (ລືມ PIN ກົດ ຂໍຕັ້ງ PIN ໃໝ່)');
    const name = first + ' ' + last;
    const face = b.face ? saveFace_(p8, b.face) : '';
    memberSheet_().appendRow([Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm'), name, "'" + phone, pinHash_(p8, pin), face].concat(inf.cells));
    return { name: name, phone: phone };
  } finally { lock.releaseLock(); }
}

// ---------- ກວດ PIN ລູກຄ້າ (ສະມາຊິກ, ບິນ ຫຼື ບັນຊີອອມເງິນ) ----------
function custAuth_(phone, pin) {
  const p8 = phone8_(phone); pin = String(pin || '');
  if (p8.length < 8 || !/^[0-9]{6}$/.test(pin)) throw new Error('ກະລຸນາເຂົ້າສູ່ລະບົບໃໝ່');
  const cache = CacheService.getScriptCache(), key = 'fail_' + p8;
  if (Number(cache.get(key) || 0) >= 5) throw new Error('ໃສ່ PIN ຜິດຫຼາຍເທື່ອ ກະລຸນາລໍຖ້າ 15 ນາທີ');
  const known = knownPin_(p8);
  if (!known || known !== pinHash_(p8, pin)) { cache.put(key, String(Number(cache.get(key) || 0) + 1), 900); throw new Error('ບໍ່ພົບບັນຊີ ຫຼື PIN ບໍ່ຖືກຕ້ອງ'); }
  return p8;
}

// ---------- ແຕ້ມສະສົມ: ຊື້ຄຳຄົບ 2 ສະຫຼຶງ (7.5 g) ຮັບຂອງລາງວັນ (21/12/2026) ----------
// ນັບ (ສະເພາະຄຳຮູບປະພັນ, ຄຳແທ່ງບໍ່ນັບ): ບິນອອມເປັນນ້ຳໜັກທີ່ຈ່າຍແລ້ວ + ເງິນອອມທີ່ແລກເປັນຄຳ (ອັດຕະໂນມັດ) + ຊື້ໜ້າຮ້ານ (ພະນັກງານສະແກນ QR ສະມາຊິກ ແລ້ວເພີ່ມ)
// ແລກລາງວັນແລ້ວ ຫັກ 7.5 g (ເລີ່ມນັບໃໝ່). ປ່ຽນຂອງລາງວັນ: Script properties ຊື່ REWARD_PRIZE
const POINTS = { SHEET: 'ແຕ້ມສະສົມ', GOAL: 7.5, START: new Date('2026-12-21T00:00:00+07:00'), PRIZE: 'ຂອງລາງວັນໂລໂກ້ຮ້ານ (ຈອກເກັບອຸນຫະພູມ ຫຼື ເສື້ອກັນລົມ)' };
const PHEAD = ['ເວລາ', 'ເບີໂທ', 'ຊື່ລູກຄ້າ', 'ປະເພດ', 'ນ້ຳໜັກ (g)', 'ອ້າງອີງ / ໝາຍເຫດ', 'ພະນັກງານ'];
function pointsSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(POINTS.SHEET);
  if (!sh) {
    sh = ss.insertSheet(POINTS.SHEET);
    sh.getRange(1, 1, 1, PHEAD.length).setValues([PHEAD]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
    sh.setFrozenRows(1);
  }
  return sh;
}
function prize_() { return PropertiesService.getScriptProperties().getProperty('REWARD_PRIZE') || POINTS.PRIZE; }
function memberKey_() {
  const props = PropertiesService.getScriptProperties();
  let k = props.getProperty('MEMBER_KEY');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); props.setProperty('MEMBER_KEY', k); }
  return k;
}
function memberSig_(p8) {
  return Utilities.computeHmacSha256Signature(p8, memberKey_()).slice(0, 5).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('').toUpperCase();
}
function memberCode_(p8) { return 'LPM-' + p8 + '-' + memberSig_(p8); }
function memberFromCode_(code) {
  const m = /LPM-(\d{8})-([0-9A-F]{10})/i.exec(String(code || ''));
  if (!m || memberSig_(m[1]) !== m[2].toUpperCase()) throw new Error('QR ນີ້ບໍ່ແມ່ນບັດສະມາຊິກຂອງຮ້ານ');
  return m[1];
}
const r3_ = x => Math.round(x * 1000) / 1000;
function pointsOf_(p8) {
  const after = d => d instanceof Date && d.getTime() >= POINTS.START.getTime();
  const log = [];
  const sh = orders_(), last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, HEAD.length).getValues().forEach(r => {
    const st = r[COL['ສະຖານະ'] - 1];
    // ຄຳແທ່ງ ບໍ່ນັບແຕ້ມ ນັບສະເພາະຄຳຮູບປະພັນ (Toby 27/12/2026)
    if (phone8_(r[COL['ເບີໂທ'] - 1]) === p8 && (st === STATUS.READY || st === STATUS.DONE) && after(r[COL['ເວລາສັ່ງ'] - 1]) &&
        String(r[COL['ລາຍການ'] - 1]).indexOf('ຄຳແທ່ງ') < 0)
      log.push({ at: r[COL['ເວລາສັ່ງ'] - 1], type: 'ອອມເປັນນ້ຳໜັກ', grams: Number(r[COL['ນ້ຳໜັກ (g)'] - 1]) || 0, ref: r[COL['ເລກບິນ'] - 1] });
  });
  saveRows_().forEach(t => {
    if (phone8_(t.phone) === p8 && t.type === STYPE.RED && t.status !== SSTATUS.CANCEL && after(t.time))
      log.push({ at: t.time, type: 'ແລກເງິນອອມເປັນຄຳ', grams: Number(t.grams) || 0, ref: t.id });
  });
  const ps = pointsSheet_(), pl = ps.getLastRow();
  if (pl > 1) ps.getRange(2, 1, pl - 1, PHEAD.length).getValues().forEach(r => {
    if (phone8_(r[1]) === p8) log.push({ at: r[0], type: String(r[3]), grams: Number(r[4]) || 0, ref: String(r[5] || '') });
  });
  log.sort((a, b) => (a.at instanceof Date ? a.at.getTime() : 0) - (b.at instanceof Date ? b.at.getTime() : 0));
  const grams = r3_(log.reduce((a, x) => a + x.grams, 0));
  const fmt = d => (d instanceof Date) ? Utilities.formatDate(d, CFG.TZ, 'dd/MM/yyyy') : String(d || '');
  const bought = r3_(log.reduce((a, x) => a + (x.grams > 0 ? x.grams : 0), 0)); // ນ້ຳໜັກທີ່ຊື້ທັງໝົດ (ບໍ່ຫັກຕອນແລກລາງວັນ)
  return { grams: grams, bought: bought, perPoint: 0.375, goal: POINTS.GOAL, prize: prize_(), ready: grams + 1e-9 >= POINTS.GOAL,
    log: log.slice(-30).reverse().map(x => ({ at: fmt(x.at), type: x.type, grams: r3_(x.grams), ref: x.ref })) };
}
function staffMemberView_(p8) {
  const acc = accountOf_(p8);
  const m = memberOf_(p8);
  return { phone: acc.phone || p8, name: acc.name, points: pointsOf_(p8), code: memberCode_(p8), photo: driveData_(faceUrl_(p8)),
    addr: m && m.village ? [m.village, m.district, m.province].join(', ') : '', dob: m ? m.dob : '', phone2: m ? m.phone2 : '' };
}
function staffMember_(b) {
  const staff = staffAuth_(b.pin);
  return { staff: staff, member: staffMemberView_(memberFromCode_(b.code)) };
}
function staffPointsAdd_(b) {
  const staff = staffAuth_(b.pin), p8 = memberFromCode_(b.code);
  const g = r3_(Number(b.grams));
  if (!(g > 0 && g <= 150)) throw new Error('ນ້ຳໜັກບໍ່ຖືກຕ້ອງ (0 – 150 ກຣາມ)');
  const acc = accountOf_(p8);
  pointsSheet_().appendRow([new Date(), "'" + (acc.phone || p8), acc.name, 'ຊື້ໜ້າຮ້ານ', g, text_(b.ref, 80), staff]);
  return { staff: staff, member: staffMemberView_(p8) };
}
function staffPointsRedeem_(b) {
  const staff = staffAuth_(b.pin), p8 = memberFromCode_(b.code);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const pt = pointsOf_(p8);
    if (!pt.ready) throw new Error('ສະສົມຍັງບໍ່ຄົບ ' + POINTS.GOAL + ' ກຣາມ');
    const acc = accountOf_(p8);
    pointsSheet_().appendRow([new Date(), "'" + (acc.phone || p8), acc.name, 'ແລກຂອງລາງວັນ', -POINTS.GOAL, prize_(), staff]);
    const amsg = '🎁 ແລກຂອງລາງວັນ: ' + acc.name + ' ' + (acc.phone || p8) + '\nໂດຍ ' + staff;
    whatsapp_(amsg);
    mailAdmin_('🎁 ແລກຂອງລາງວັນ · ' + acc.name, amsg);
  } finally { lock.releaseLock(); }
  return { staff: staff, member: staffMemberView_(p8) };
}

// ---------- ໜ້າພະນັກງານ: ສະຫຼຸບແຕ້ມມື້ນີ້ / ທັງໝົດ ແລະ ຄົ້ນຫາລູກຄ້າດ້ວຍເບີໂທ (ຫຼື 4 ໂຕທ້າຍ) ----------
function staffOverview_(b) {
  const staff = staffAuth_(b.pin);
  const all = b.scope === 'all';
  const today = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy');
  const day = d => (d instanceof Date) ? Utilities.formatDate(d, CFG.TZ, 'dd/MM/yyyy') : String(d || '').slice(0, 10);
  const ms = memberSheet_(), ml = ms.getLastRow();
  const mrows = ml > 1 ? ms.getRange(2, 1, ml - 1, 3).getValues() : [];
  const newToday = mrows.filter(r => day(r[0]) === today).length;
  const ps = pointsSheet_(), pl = ps.getLastRow();
  let rows = pl > 1 ? ps.getRange(2, 1, pl - 1, PHEAD.length).getValues() : [];
  if (!all) rows = rows.filter(r => day(r[0]) === today);
  const add = rows.filter(r => Number(r[4]) > 0), red = rows.filter(r => Number(r[4]) < 0);
  const people = {};
  add.forEach(r => { people[phone8_(r[1])] = 1; });
  const list = rows.slice(-80).reverse().map(r => ({
    at: (r[0] instanceof Date) ? Utilities.formatDate(r[0], CFG.TZ, all ? 'dd/MM HH:mm' : 'HH:mm') : String(r[0]),
    phone: String(r[1]).replace(/^'/, ''), name: String(r[2] || ''), type: String(r[3]), grams: r3_(Number(r[4]) || 0),
    ref: String(r[5] || ''), staff: String(r[6] || ''), code: phone8_(r[1]).length === 8 ? memberCode_(phone8_(r[1])) : '' }));
  return { staff: staff, scope: all ? 'all' : 'today', members: mrows.length, newToday: newToday,
    adds: add.length, customers: Object.keys(people).length, grams: r3_(add.reduce((a, r) => a + Number(r[4]), 0)),
    prizes: red.length, list: list, inst: instStats_(), owe: oweSummary_() };
}
function staffSearch_(b) {
  const staff = staffAuth_(b.pin);
  const q = String(b.q || '').replace(/\D/g, '');
  if (q.length < 4) throw new Error('ພິມເບີໂທ ຢ່າງໜ້ອຍ 4 ໂຕທ້າຍ');
  const found = {};
  const take = (phone, name) => {
    const p8 = phone8_(phone);
    if (p8.length !== 8) return;
    const digits = String(phone).replace(/\D/g, '');
    if (!(digits.slice(-q.length) === q || p8.indexOf(q.slice(-8)) >= 0)) return;
    if (!found[p8]) found[p8] = { phone: String(phone).replace(/^'/, ''), name: name || '' };
    else if (!found[p8].name && name) found[p8].name = name;
  };
  const ms = memberSheet_(), ml = ms.getLastRow();
  if (ml > 1) ms.getRange(2, 1, ml - 1, 3).getValues().forEach(r => take(r[2], r[1]));
  const ps = pointsSheet_(), pl = ps.getLastRow();
  if (pl > 1) ps.getRange(2, 1, pl - 1, 3).getValues().forEach(r => take(r[1], r[2]));
  const sh = orders_(), ol = sh.getLastRow();
  if (ol > 1) sh.getRange(2, 1, ol - 1, HEAD.length).getValues().forEach(r => take(r[COL['ເບີໂທ'] - 1], r[COL['ຊື່ລູກຄ້າ'] - 1]));
  saveRows_().forEach(t => take(t.phone, t.name));
  const keys = Object.keys(found).slice(0, 15);
  return { staff: staff, results: keys.map(p8 => {
    const pt = pointsOf_(p8);
    return { name: found[p8].name, phone: found[p8].phone, code: memberCode_(p8), grams: pt.grams, ready: pt.ready };
  }), more: Object.keys(found).length > keys.length };
}

// ---------- ລູກຄ້າຈ່າຍເງິນສົດທີ່ຮ້ານ: ພະນັກງານສະແກນ QR ບິນ (LPS-) ຫຼື ລາຍການຝາກ (SAV-) ແລ້ວຢືນຢັນ ----------
const CASH_BILL_MIN = 30; // ບິນອອມເປັນນ້ຳໜັກ ຮັບເງິນສົດໄດ້ພາຍໃນ 30 ນາທີຫຼັງສ້າງ (ລາຄາຂອງບິນ)
function staffCash_(b) {
  const staff = staffAuth_(b.pin);
  const id = String(b.id || '').trim().toUpperCase();
  const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (/^LPS-/.test(id)) {
      const f = staffFind_(id);
      const st = String(f.r[COL['ສະຖານະ'] - 1]);
      if (st !== STATUS.WAIT_PAY && st !== STATUS.WAIT_CHECK) throw new Error('ບິນນີ້ຮັບເງິນບໍ່ໄດ້ ສະຖານະ: ' + st);
      const made = f.r[COL['ເວລາສັ່ງ'] - 1];
      if (made instanceof Date && Date.now() - made.getTime() > CASH_BILL_MIN * 60000) throw new Error('ບິນນີ້ສ້າງເກີນ ' + CASH_BILL_MIN + ' ນາທີແລ້ວ ລາຄາອາດປ່ຽນ ໃຫ້ລູກຄ້າສ້າງບິນໃໝ່');
      f.sh.getRange(f.row, COL['ສະຖານະ']).setValue(STATUS.READY);
      stamp_(f.sh.getRange(f.row, COL['ເວລາຢືນຢັນເງິນ']));
      const nc = f.sh.getRange(f.row, COL['ໝາຍເຫດແອັດມິນ']);
      nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + 'ຈ່າຍເງິນສົດທີ່ຮ້ານ ຮັບໂດຍ ' + staff + ' ' + when);
      SpreadsheetApp.flush();
      bigBill_(f.sh, f.row);
      const amsg = '💵 ຮັບເງິນສົດ: ' + id + ' ' + Number(f.r[COL['ຍອດໂອນ (ກີບ)'] - 1]).toLocaleString('en-US') + ' ກີບ\nໂດຍ ' + staff;
      whatsapp_(amsg);
      mailAdmin_('💵 ຮັບເງິນສົດ ' + Number(f.r[COL['ຍອດໂອນ (ກີບ)'] - 1]).toLocaleString('en-US') + ' ກີບ · ' + f.r[COL['ຊື່ລູກຄ້າ'] - 1] + ' · ' + id, amsg);
      return { staff: staff, kind: 'bill', order: staffView_(staffFind_(id)) };
    }
    if (/^SAV-/.test(id)) {
      const t = saveRows_().find(x => String(x.id).toUpperCase() === id);
      if (!t) throw new Error('ບໍ່ພົບລາຍການ ' + id);
      if (t.type !== STYPE.DEP || (t.status !== SSTATUS.DEP_WAIT && t.status !== SSTATUS.DEP_EXP && t.status !== SSTATUS.DEP_CHECK)) throw new Error('ລາຍການນີ້ຮັບເງິນບໍ່ໄດ້ ສະຖານະ: ' + t.status);
      if (b.check) return { staff: staff, kind: 'save', save: { id: t.id, name: t.name, phone: t.phone, amount: t.amount, status: t.status } };
      const sh = saveSheet_();
      sh.getRange(t.row, SCOL['ສະຖານະ']).setValue(SSTATUS.DEP_OK);
      stamp_(sh.getRange(t.row, SCOL['ເວລາຢືນຢັນ']));
      const nc = sh.getRange(t.row, SCOL['ໝາຍເຫດແອັດມິນ']);
      nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + 'ຈ່າຍເງິນສົດທີ່ຮ້ານ ຮັບໂດຍ ' + staff + ' ' + when);
      SpreadsheetApp.flush();
      const amsg = '💵 ຮັບເງິນສົດ (ອອມເປັນເງິນ): ' + id + ' ' + t.amount.toLocaleString('en-US') + ' ກີບ · ' + t.name + '\nໂດຍ ' + staff;
      whatsapp_(amsg);
      mailAdmin_('💵 ຮັບເງິນສົດ ' + t.amount.toLocaleString('en-US') + ' ກີບ · ' + t.name + ' · ' + id, amsg);
      return { staff: staff, kind: 'save', save: { id: t.id, name: t.name, phone: t.phone, amount: t.amount, status: SSTATUS.DEP_OK } };
    }
    throw new Error('ເລກລາຍການບໍ່ຖືກຕ້ອງ (LPS-… ຫຼື SAV-…)');
  } finally { lock.releaseLock(); }
}

// ---------- ໃບເສັດຂອງລູກຄ້າ: ຖ່າຍຮູບເກັບໄວ້ໃນແອັບ (ຂາຍ ຫຼື ປ່ຽນຄຳ ບໍ່ຕ້ອງເອົາໃບເສັດມາ) ----------
const RECEIPT = { SHEET: 'ໃບເສັດລູກຄ້າ', FOLDER: 'ໃບເສັດລູກຄ້າ Litpasong', MAX: 300 };
// ---------- ກວດເງິນເຂົ້າ (Toby 29/12/2026) ----------
// ລູກຄ້າໂອນແລ້ວ ແຕ່ບໍ່ແນບສະລິບ: ລາຍການຈະເປັນ "ໝົດເວລາໂອນ" · ໜ້າພະນັກງານສະແດງລາຍການເຫຼົ່ານີ້ 48 ຊມ ລ່າສຸດ ໃຫ້ທຽບກັບເງິນເຂົ້າໃນທະນາຄານ
// ແລະ ລາຍການອື່ນທີ່ຄ້າງຂອງລູກຄ້າຄົນດຽວກັນ (ເຕືອນຕອນແນບສະລິບ ກັນແນບສະລິບຜິດລາຍການ)
const UNPAID_HOURS = 48;
function toDate_(v) {
  if (v instanceof Date) return v;
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(String(v || ''));
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] || 0)) : null;
}
function openItems_(p8, hours) {
  const out = [], since = Date.now() - (hours || UNPAID_HOURS) * 3600000;
  const test = (...a) => a.some(x => /ທົດສອບ|ບໍ່ແມ່ນລູກຄ້າຈິງ/.test(String(x || '')));
  const os = orders_(), ol = os.getLastRow();
  if (ol > 1) os.getRange(2, 1, ol - 1, HEAD.length).getValues().forEach((r, i) => {
    const g = h => r[COL[h] - 1];
    const st = String(g('ສະຖານະ')), d = toDate_(g('ເວລາສັ່ງ'));
    if (![STATUS.WAIT_PAY, STATUS.WAIT_CHECK, STATUS.EXPIRED].includes(st) || !d || d.getTime() < since) return;
    if (test(g('ຊື່ລູກຄ້າ'), g('ໝາຍເຫດແອັດມິນ'))) return;
    if (p8 && phone8_(g('ເບີໂທ')) !== p8) return;
    out.push({ kind: 'bill', id: String(g('ເລກບິນ')), row: i + 2, name: String(g('ຊື່ລູກຄ້າ') || ''), phone: String(g('ເບີໂທ') || '').replace(/^'/, ''),
      amount: Number(g('ຍອດໂອນ (ກີບ)')) || 0, item: String(g('ລາຍການ') || ''), status: st, slip: !!g('ສະລິບ'),
      slipUrl: String(g('ສະລິບ') || ''), check: String(g('ຜົນກວດສະລິບ') || ''), slipAt: toDate_(g('ເວລາແນບສະລິບ')),
      time: Utilities.formatDate(d, CFG.TZ, 'dd/MM HH:mm'), ms: d.getTime() });
  });
  saveRows_().forEach(t => {
    if (t.type !== STYPE.DEP || ![SSTATUS.DEP_WAIT, SSTATUS.DEP_CHECK, SSTATUS.DEP_EXP].includes(t.status) || test(t.name)) return;
    const d = toDate_(t.time);
    if (!d || d.getTime() < since) return;
    if (p8 && phone8_(t.phone) !== p8) return;
    out.push({ kind: 'save', id: t.id, row: t.row, name: t.name, phone: String(t.phone || ''), amount: t.amount, item: 'ອອມເປັນເງິນ', status: t.status,
      slip: !!(t.slipAt || t.slipUrl), slipUrl: t.slipUrl, check: t.check, slipAt: toDate_(t.slipAt), time: Utilities.formatDate(d, CFG.TZ, 'dd/MM HH:mm'), ms: d.getTime() });
  });
  return out.sort((a, b) => b.ms - a.ms);
}
// ຂໍ້ຄວາມເຕືອນ ເມື່ອລູກຄ້າຄົນດຽວກັນມີລາຍການອື່ນຄ້າງ
function othersWarn_(phone, id, amount) {
  try {
    const o = openItems_(phone8_(phone), 24).filter(x => x.id !== id);
    if (!o.length) return '';
    return '⚠️ ລູກຄ້າຄົນນີ້ມີລາຍການອື່ນຄ້າງ: ' + o.map(x => x.id + ' ' + x.amount.toLocaleString('en-US') + ' ກີບ (' + x.status + ')').join(', ') +
      ' · ກວດຍອດໃນສະລິບໃຫ້ຕົງ ' + Number(amount).toLocaleString('en-US') + ' ກີບ ຂອງລາຍການນີ້';
  } catch (e) { return ''; }
}
// ໜ້າພະນັກງານ: ລາຍການທີ່ໝົດເວລາໂອນ ແລະ ບໍ່ມີສະລິບ (48 ຊມ)
function staffUnpaid_(b) {
  staffAuth_(b.pin);
  return { list: openItems_('', UNPAID_HOURS).filter(x => x.status === STATUS.EXPIRED && !x.slip).map(x => { delete x.row; return x; }) };
}
// ພະນັກງານກວດເຫັນເງິນເຂົ້າໃນທະນາຄານແລ້ວ → ຢືນຢັນ (ບໍ່ຕ້ອງເຂົ້າໄປແກ້ໃນຊີດ)
function staffPaidLate_(b) {
  const staff = staffAuth_(b.pin);
  const id = String(b.id || '').trim().toUpperCase(), ref = text_(b.ref, 60);
  const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const x = openItems_('', UNPAID_HOURS).find(i => i.id.toUpperCase() === id);
    if (!x || x.status !== STATUS.EXPIRED) throw new Error('ລາຍການນີ້ຢືນຢັນບໍ່ໄດ້ (ບໍ່ພົບ ຫຼື ສະຖານະປ່ຽນແລ້ວ)');
    const note = '✅ ເງິນເຂົ້າແທ້ (ລູກຄ້າບໍ່ໄດ້ແນບສະລິບ) ກວດໃນທະນາຄານ ຢືນຢັນໂດຍ ' + staff + ' ' + when + (ref ? ' · ອ້າງອີງ ' + ref : '');
    if (x.kind === 'bill') {
      const sh = orders_();
      sh.getRange(x.row, COL['ສະຖານະ']).setValue(STATUS.READY);
      stamp_(sh.getRange(x.row, COL['ເວລາຢືນຢັນເງິນ']));
      const nc = sh.getRange(x.row, COL['ໝາຍເຫດແອັດມິນ']); nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + note);
      SpreadsheetApp.flush(); bigBill_(sh, x.row);
    } else {
      const sh = saveSheet_();
      sh.getRange(x.row, SCOL['ສະຖານະ']).setValue(SSTATUS.DEP_OK);
      stamp_(sh.getRange(x.row, SCOL['ເວລາຢືນຢັນ']));
      const nc = sh.getRange(x.row, SCOL['ໝາຍເຫດແອັດມິນ']); nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + note);
    }
    SpreadsheetApp.flush();
    mailAdmin_('✅ ຢືນຢັນເງິນເຂົ້າ (ບໍ່ມີສະລິບ) ' + x.amount.toLocaleString('en-US') + ' ກີບ · ' + x.name + ' · ' + x.id, note);
    return { id: x.id, staff: staff };
  } finally { lock.releaseLock(); }
}

// ---------- ກວດສະລິບອັດຕະໂນມັດ (Toby 29/12/2026) ----------
// ລູກຄ້າແນບສະລິບ → Google Drive ອ່ານຕົວໜັງສືໃນຮູບ (OCR) → ທຽບກັບລາຍການ: ຍອດເງິນ, ຊື່ຜູ້ຮັບ (ຮ້ານ), ເວລາໂອນ, ເລກອ້າງອີງຊ້ຳ
// ຜົນໃສ່ຖັນ "ຜົນກວດສະລິບ" + ອີເມວ/Telegram · ລະບົບບໍ່ຢືນຢັນເອງ: ແອັດມິນເບິ່ງເງິນເຂົ້າໃນ BCEL ແລ້ວກົດຢືນຢັນໃນໜ້າພະນັກງານ
// ເພາະສະລິບປອມເຮັດໃຫ້ທຸກຢ່າງຕົງໄດ້ · ຖ້າອ່ານບໍ່ໄດ້ ຫຼື ຜິດພາດ ລູກຄ້າຍັງແນບສະລິບໄດ້ປົກກະຕິ
const SLIPCHK = {
  SHOP: /ລິດປະສົງ|ລິດປະສິງ|ລິດປະສົງ|L[I1]TH?PAS[O0]NG|L[I1]DPAS[O0]NG|PHAK[O0]US[O0]N/i,
  BEFORE_MIN: 10,   // ເວລາໂອນກ່ອນສ້າງລາຍການໄດ້ບໍ່ເກີນ 10 ນາທີ (ໂມງໂທລະສັບບໍ່ຕົງ)
  AFTER_MIN: 5,     // ແລະ ບໍ່ຫຼັງເວລາແນບສະລິບເກີນ 5 ນາທີ
};
const laoDate_ = (y, mo, d, h, mi, s) => new Date(Date.UTC(y < 100 ? 2000 + y : y, mo - 1, d, h - 7, mi, s || 0)); // ເວລາລາວ UTC+7
function laoTime_(v) {
  if (v instanceof Date) return v;
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(String(v || ''));
  return m ? laoDate_(+m[3], +m[2], +m[1], +m[4], +m[5], +(m[6] || 0)) : null;
}
const kipTxt_ = n => Number(n || 0).toLocaleString('en-US');
const MON_ = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };

// ອ່ານຂໍ້ມູນຈາກຕົວໜັງສືໃນສະລິບ
function slipParse_(text) {
  const T = String(text || '').replace(/[\u00a0\t]/g, ' ');
  const U = T.toUpperCase();
  const nums = [], lak = [];
  const numRe = /\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:\.\d{1,2})?/g;
  const val = x => {
    let v = x;
    if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(v)) v = v.replace(/\.\d{1,2}$/, '').replace(/,/g, '');
    else if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(v)) v = v.replace(/,\d{1,2}$/, '').replace(/\./g, '');
    else v = v.replace(/\.\d{1,2}$/, '');
    return Number(v);
  };
  let m;
  while ((m = numRe.exec(U))) nums.push(val(m[0]));
  // ຍອດທີ່ຢູ່ຕິດ LAK / ກີບ / ₭
  const lakRe = /(?:LAK|KIP|₭|ກີບ)\s*[-–]?\s*(\d[\d,.]*\d)|(\d[\d,.]*\d)\s*(?:LAK|KIP|₭|ກີບ)/g;
  while ((m = lakRe.exec(U))) { const v = val(m[1] || m[2]); if (v >= 1000) lak.push(v); }
  // ເວລາ
  const times = [];
  const push = (y, mo, d, h, mi, s) => { if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && h < 24 && mi < 60) times.push(laoDate_(y, mo, d, h, mi, s)); };
  const tRes = [
    [/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})[\s,|]*(?:ເວລາ|TIME)?[\s,:|]*(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?/g, x => push(+x[3], +x[2], +x[1], +x[4], +x[5], +(x[6] || 0))],
    [/(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})[\sT,|]*(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?/g, x => push(+x[1], +x[2], +x[3], +x[4], +x[5], +(x[6] || 0))],
    [/(\d{1,2})[\s-]*(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*[\s,-]*(\d{4}|\d{2})[\s,|]*(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?/g, x => push(+x[3], MON_[x[2]], +x[1], +x[4], +x[5], +(x[6] || 0))],
  ];
  tRes.forEach(([re, f]) => { let x; while ((x = re.exec(U))) f(x); });
  // ເລກອ້າງອີງ: ຕົວອັກສອນປົນຕົວເລກ 10–20 ໂຕ ຫຼື BCEL ແບບ "2026 12 29 4417410"
  const refs = {};
  (U.match(/\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{10,20}\b/g) || []).forEach(r => { refs[r] = 1; });
  let r2; const bRe = /\b(20\d{2}) ?(\d{2}) ?(\d{2}) ?(\d{6,8})\b/g;
  while ((r2 = bRe.exec(U))) refs[r2[1] + r2[2] + r2[3] + r2[4]] = 1;
  // ບໍ່ນັບລະຫັດບັນຊີຮ້ານຄ້າ (merchant) ເຊັ່ນ mch63228b3f779ea ເປັນເລກອ້າງອີງ: ມັນຢູ່ໃນທຸກສະລິບທີ່ໂອນເຂົ້າຮ້ານ
  // ເຄີຍເຮັດໃຫ້ລະບົບແຈ້ງ "ສະລິບຊ້ຳ" ຜິດ (SAV-20261230-0011, Toby 30/12/2026)
  Object.keys(refs).forEach(r => { if (/MCH[0-9A-F]{6,}/.test(r)) delete refs[r]; });
  return { nums: nums, lak: lak, times: times, refs: Object.keys(refs), shop: SLIPCHK.SHOP.test(T), len: T.replace(/\s/g, '').length };
}
const refKey_ = r => 'SLIPREF_' + String(r).replace(/O/g, '0').replace(/[IL]/g, '1');

// ທຽບກັບລາຍການ. exp = { id, amount, from (ເວລາສ້າງລາຍການ), now? }
function slipJudge_(p, exp, refOwner) {
  const items = []; let bad = 0, unk = 0;
  const now = exp.now || new Date();
  // 1) ຍອດເງິນ
  if (p.nums.indexOf(exp.amount) >= 0) items.push('✅ ຍອດ ' + kipTxt_(exp.amount) + ' ກີບ ຕົງ');
  else if (p.lak.length) { bad++; items.push('❌ ຍອດໃນສະລິບ ' + kipTxt_(p.lak[0]) + ' ບໍ່ຕົງ ' + kipTxt_(exp.amount) + ' ກີບ'); }
  else { unk++; items.push('❓ ອ່ານຍອດເງິນບໍ່ໄດ້'); }
  // 2) ຜູ້ຮັບ
  if (p.shop) items.push('✅ ໂອນເຂົ້າບັນຊີຮ້ານ');
  else { unk++; items.push('❓ ອ່ານຊື່ຜູ້ຮັບບໍ່ໄດ້ (ກວດວ່າເປັນບັນຊີຮ້ານ)'); }
  // 3) ເວລາໂອນ
  const from = exp.from instanceof Date ? exp.from.getTime() - SLIPCHK.BEFORE_MIN * 60000 : 0;
  const to = now.getTime() + SLIPCHK.AFTER_MIN * 60000;
  const fmt = d => { const l = new Date(d.getTime() + 7 * 3600000); const z = n => String(n).padStart(2, '0'); return z(l.getUTCDate()) + '/' + z(l.getUTCMonth() + 1) + ' ' + z(l.getUTCHours()) + ':' + z(l.getUTCMinutes()); };
  const inWin = p.times.filter(d => d.getTime() >= from && d.getTime() <= to);
  if (inWin.length) items.push('✅ ເວລາໂອນ ' + fmt(inWin[0]));
  else if (p.times.length) { bad++; items.push('❌ ເວລາໂອນ ' + fmt(p.times[0]) + ' ບໍ່ກົງກັບເວລາລາຍການ' + (exp.from instanceof Date ? ' (' + fmt(exp.from) + ')' : '') + ', ອາດເປັນສະລິບເກົ່າ'); }
  else { unk++; items.push('❓ ອ່ານເວລາໂອນບໍ່ໄດ້'); }
  // 4) ເລກອ້າງອີງຊ້ຳ
  const dup = p.refs.map(r => [r, refOwner(r)]).filter(x => x[1] && x[1] !== exp.id);
  if (dup.length) { bad++; items.push('❌ ເລກອ້າງອີງ ' + dup[0][0] + ' ເຄີຍໃຊ້ກັບ ' + dup[0][1] + ' ແລ້ວ (ສະລິບຊ້ຳ)'); }
  else if (p.refs.length) items.push('✅ ອ້າງອີງ ' + p.refs.slice(0, 2).join(' / ') + ' ບໍ່ຊ້ຳ');
  else { unk++; items.push('❓ ອ່ານເລກອ້າງອີງບໍ່ໄດ້'); }
  const level = bad ? 'bad' : unk ? 'unk' : 'ok';
  const icon = { ok: '✅', unk: '⚠️', bad: '❌' }[level];
  const head = { ok: '✅ ສະລິບຕົງ · ກວດເງິນເຂົ້າ BCEL ແລ້ວກົດຢືນຢັນ', unk: '⚠️ ອ່ານສະລິບບໍ່ຄົບ · ເບິ່ງສະລິບເອງ', bad: '❌ ສະລິບມີຈຸດບໍ່ຕົງ · ຢ່າຢືນຢັນຈົນກວ່າຈະກວດ' }[level];
  return { level: level, icon: icon, head: head, items: items, refs: p.refs,
    text: head + ' | ' + items.join(' · '), short: icon + ' ລະບົບກວດສະລິບ: ' + { ok: 'ຕົງ', unk: 'ອ່ານບໍ່ຄົບ', bad: 'ມີຈຸດບໍ່ຕົງ' }[level] };
}
// Google Drive OCR: ອັບຮູບເປັນ Google Docs ຊົ່ວຄາວ → ເອົາຕົວໜັງສື → ລຶບຖິ້ມ (ໃຊ້ສິດ Drive ທີ່ສະຄຣິບມີຢູ່ແລ້ວ)
function slipOcr_(blob) {
  const auth = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
  const up = lang => {
    const bd = 'lps' + Date.now();
    const meta = JSON.stringify({ name: 'ocr-tmp-' + Date.now(), mimeType: 'application/vnd.google-apps.document' });
    const payload = Utilities.newBlob('--' + bd + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + bd + '\r\nContent-Type: ' + blob.getContentType() + '\r\n\r\n').getBytes()
      .concat(blob.getBytes()).concat(Utilities.newBlob('\r\n--' + bd + '--').getBytes());
    return UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id' + (lang ? '&ocrLanguage=' + lang : ''),
      { method: 'post', contentType: 'multipart/related; boundary=' + bd, payload: payload, headers: auth, muteHttpExceptions: true });
  };
  let r = up('lo');
  if (r.getResponseCode() !== 200) r = up('');
  if (r.getResponseCode() !== 200) { console.warn('slipOcr_ upload ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 200)); return ''; }
  const id = JSON.parse(r.getContentText()).id;
  try {
    const t = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=text/plain', { headers: auth, muteHttpExceptions: true });
    return t.getResponseCode() === 200 ? t.getContentText('UTF-8') : '';
  } finally {
    try { UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id, { method: 'delete', headers: auth, muteHttpExceptions: true }); } catch (e) {}
  }
}
// ກວດສະລິບ 1 ໃບ: ບໍ່ເຄີຍ throw (ລູກຄ້າແນບສະລິບໄດ້ສະເໝີ)
function slipCheck_(blob, exp) {
  try {
    const text = slipOcr_(blob);
    const p = slipParse_(text);
    if (p.len < 15) return { level: 'unk', icon: '⚠️', head: '⚠️ ລະບົບອ່ານສະລິບບໍ່ໄດ້ · ເບິ່ງສະລິບເອງ', items: [], refs: [], text: '⚠️ ລະບົບອ່ານສະລິບບໍ່ໄດ້ · ເບິ່ງສະລິບເອງ', short: '⚠️ ລະບົບກວດສະລິບ: ອ່ານບໍ່ໄດ້' };
    const props = PropertiesService.getScriptProperties();
    const res = slipJudge_(p, exp, r => props.getProperty(refKey_(r)));
    // ຈື່ເລກອ້າງອີງ ກັນເອົາສະລິບໃບດຽວກັນ (ຖ່າຍໜ້າຈໍໃໝ່) ມາໃຊ້ຊ້ຳ
    p.refs.forEach(r => { if (!props.getProperty(refKey_(r))) { try { props.setProperty(refKey_(r), exp.id); } catch (e) {} } });
    return res;
  } catch (e) {
    console.warn('slipCheck_ ' + e);
    return { level: 'unk', icon: '⚠️', head: '⚠️ ລະບົບກວດສະລິບບໍ່ສຳເລັດ · ເບິ່ງສະລິບເອງ', items: [], refs: [], text: '⚠️ ລະບົບກວດສະລິບບໍ່ສຳເລັດ · ເບິ່ງສະລິບເອງ', short: '⚠️ ລະບົບກວດສະລິບ: ບໍ່ສຳເລັດ' };
  }
}
// ທົດສອບ: ເລືອກ testSlipCheck ແລ້ວກົດ Run → ກວດສະລິບລ່າສຸດໃນຊີດ "ອອມຄຳ" (ບໍ່ປ່ຽນຂໍ້ມູນໃນຊີດ) ເບິ່ງຜົນໃນ Execution log
function testSlipCheck() {
  const t = saveRows_().filter(r => r.slipUrl).pop();
  if (!t) { Logger.log('ຍັງບໍ່ມີສະລິບ'); return; }
  const id = (/\/d\/([\w-]+)/.exec(t.slipUrl) || [])[1];
  const text = slipOcr_(DriveApp.getFileById(id).getBlob());
  Logger.log('ຕົວໜັງສືທີ່ອ່ານໄດ້:\n' + text);
  Logger.log(slipJudge_(slipParse_(text), { id: t.id, amount: t.amount, from: laoTime_(t.time), now: laoTime_(t.slipAt) || new Date() }, () => '').text);
}

// ---------- ໜ້າພະນັກງານ: ໂຫຼດເທື່ອດຽວ (ໄວຂຶ້ນ 29/12/2026) ----------
// ເມື່ອກ່ອນໜ້າຫຼັກສົ່ງ 4 ຄຳຂໍພ້ອມກັນ + ທຸກ 20 ວິນາທີ ເຮັດໃຫ້ກົດປຸ່ມແລ້ວຊ້າ · ຕອນນີ້ລວມເປັນ 1 ຄຳຂໍ ແລະ ສະຫຼຸບເກັບໄວ້ 60 ວິນາທີ
function staffHome_(b) {
  const staff = staffAuth_(b.pin);
  const out = { staff: staff };
  const safe = (k, f) => { try { out[k] = f(); } catch (e) { out[k + 'Err'] = String(e.message || e); } };
  // parts: ໂຫຼດສະເພາະແຖບທີ່ເປີດ (Toby 29/12/2026) · ບໍ່ສົ່ງ = ໂຫຼດທັງໝົດ (ແບບເກົ່າ)
  const want = k => !Array.isArray(b.parts) || b.parts.indexOf(k) >= 0;
  const items = (want('checks') || want('unpaid')) ? openItems_('', UNPAID_HOURS) : [];
  if (want('checks')) safe('checks', () => items.filter(x => x.status === STATUS.WAIT_CHECK && x.slip).map(x => ({ id: x.id, kind: x.kind, name: x.name, phone: x.phone, amount: x.amount, item: x.item,
    time: x.time, slipAt: x.slipAt instanceof Date ? Utilities.formatDate(x.slipAt, CFG.TZ, 'dd/MM HH:mm') : '', check: x.check || '' })));
  if (want('unpaid')) safe('unpaid', () => items.filter(x => x.status === STATUS.EXPIRED && !x.slip).map(x => { delete x.row; delete x.slipUrl; return x; }));
  out.auto = autoState_();
  safe('sell', () => sellState_());
  if (want('checks')) safe('autoList', () => autoList_());
  if (want('checks')) safe('sellReqs', () => sellReqList_());
  if (want('checks')) safe('wdList', () => wdList_());
  if (want('resets')) safe('resets', () => staffResets_(b).resets);
  if (want('del')) safe('del', () => staffDelList_(b).list);
  if (b.ov && want('ov')) safe('ov', () => {
    const c = CacheService.getScriptCache(), k = 'ov_' + (b.ov === 'all' ? 'all' : 'today');
    const hit = !b.fresh && c.get(k);
    if (hit) return JSON.parse(hit);
    const v = staffOverview_({ pin: b.pin, scope: b.ov });
    try { c.put(k, JSON.stringify(v), 60); } catch (e) {}
    return v;
  });
  return out;
}
// ຮູບສະລິບ ຂະໜາດເຕັມ ສຳລັບໜ້າພະນັກງານ
function staffSlipImg_(b) {
  staffAuth_(b.pin);
  const x = openItems_('', UNPAID_HOURS).find(i => i.id === String(b.id || '').toUpperCase());
  if (!x || !x.slipUrl) throw new Error('ບໍ່ພົບສະລິບ');
  return { img: driveData_(x.slipUrl) };
}
// ຢືນຢັນເງິນເຂົ້າ (ລາຍການ "ລໍຖ້າກວດເງິນ") ຈາກໜ້າພະນັກງານ · ບໍ່ຕ້ອງເຂົ້າໄປປ່ຽນໃນຊີດ
function staffConfirm_(b) {
  const staff = staffAuth_(b.pin);
  const id = String(b.id || '').trim().toUpperCase();
  const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm:ss');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const x = openItems_('', UNPAID_HOURS).find(i => i.id.toUpperCase() === id);
    if (!x || x.status !== STATUS.WAIT_CHECK) throw new Error('ລາຍການນີ້ຢືນຢັນບໍ່ໄດ້ (ບໍ່ພົບ ຫຼື ຢືນຢັນໄປແລ້ວ)');
    const sh = x.kind === 'bill' ? orders_() : saveSheet_();
    const C = x.kind === 'bill' ? COL : SCOL;
    const stc = sh.getRange(x.row, C['ສະຖານະ']);
    const to = x.kind === 'bill' ? STATUS.READY : SSTATUS.DEP_OK;
    stc.setValue(to);
    stamp_(sh.getRange(x.row, x.kind === 'bill' ? COL['ເວລາຢືນຢັນເງິນ'] : SCOL['ເວລາຢືນຢັນ']));
    try { const old = stc.getNote(); stc.setNote((old ? old + '\n' : '') + when + '  ' + STATUS.WAIT_CHECK + ' → ' + to + '  (ໜ້າພະນັກງານ: ' + staff + ')'); } catch (e) {}
    SpreadsheetApp.flush();
    if (x.kind === 'bill') bigBill_(sh, x.row);
    return { id: x.id, staff: staff, amount: x.amount };
  } finally { lock.releaseLock(); }
}

// ແນບສະລິບແທນລູກຄ້າ (Toby 29/12/2026): ລູກຄ້າສົ່ງສະລິບທາງ WhatsApp → ພະນັກງານແນບໃນໜ້າພະນັກງານ
// ເກັບຮູບໃນ Drive, ລິ້ງໃນຖັນ "ສະລິບ", ຮູບນ້ອຍໃນ "ຮູບສະລິບ" · ບໍ່ປ່ຽນສະຖານະ (ຢືນຢັນແຍກ) · ກັນສະລິບຊ້ຳຄືເກົ່າ
function staffAttachSlip_(b) {
  const staff = staffAuth_(b.pin);
  const id = String(b.id || '').trim().toUpperCase();
  if (!/^(LPS|SAV)-\d{8}-\d{4}$/.test(id)) throw new Error('ເລກລາຍການບໍ່ຖືກ (ເຊັ່ນ SAV-20261229-0006)');
  const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.image || ''));
  if (!m) throw new Error('ກະລຸນາເລືອກຮູບສະລິບ');
  const bytes = Utilities.base64Decode(m[3]);
  if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບໃຫຍ່ເກີນໄປ');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const bill = id.indexOf('LPS') === 0;
    const sh = bill ? orders_() : saveSheet_(), C = bill ? COL : SCOL;
    const last = sh.getLastRow();
    const ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0]).toUpperCase()) : [];
    const i = ids.indexOf(id);
    if (i < 0) throw new Error('ບໍ່ພົບລາຍການ ' + id);
    const row = i + 2;
    if (String(sh.getRange(row, C['ສະລິບ']).getValue())) throw new Error('ລາຍການນີ້ມີສະລິບແລ້ວ');
    const h = slipHash_(bytes);
    slipDupCheck_(h, id);
    const ext = m[2] === 'jpeg' ? 'jpg' : m[2];
    const file = folder_().createFile(Utilities.newBlob(bytes, m[1], id + '-WhatsApp.' + ext));
    slipDupSave_(h, id);
    sh.getRange(row, C['ສະລິບ']).setValue(file.getUrl());
    slipCell_(sh.getRange(row, C['ຮູບສະລິບ']), b.thumb, id);
    const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
    const nc = sh.getRange(row, C['ໝາຍເຫດແອັດມິນ']);
    nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + '📎 ສະລິບຈາກ WhatsApp ແນບໂດຍ ' + staff + ' ' + when);
    return { id: id, url: file.getUrl(), staff: staff };
  } finally { lock.releaseLock(); }
}

// ---------- ສະຫຼຸບຍອດທີ່ຮ້ານຕິດລູກຄ້າ (24/12/2026) ----------
// ຄຳ: ບິນ "ຈ່າຍແລ້ວ ພ້ອມຮັບ" + ແລກຄຳຈາກເງິນອອມ "ລໍຖ້າຮັບຄຳ" · ເງິນ: ຍອດອອມເປັນເງິນຄົງເຫຼືອ (ຢືນຢັນແລ້ວ ລົບ ແລກ/ຖອນ)
// ບໍ່ນັບລາຍການທົດສອບ (ໝາຍເຫດ ຫຼື ຊື່ມີຄຳວ່າ ທົດສອບ / ບໍ່ແມ່ນລູກຄ້າຈິງ)
function oweSummary_() {
  const test = (...a) => a.some(x => /ທົດສອບ|ບໍ່ແມ່ນລູກຄ້າຈິງ/.test(String(x || '')));
  const gold = { bills: 0, grams: 0, paid: 0, list: [] };
  const os = orders_(), ol = os.getLastRow();
  if (ol > 1) os.getRange(2, 1, ol - 1, HEAD.length).getValues().forEach(r => {
    const g = h => r[COL[h] - 1];
    if (g('ສະຖານະ') !== STATUS.READY || test(g('ຊື່ລູກຄ້າ'), g('ໝາຍເຫດແອັດມິນ'))) return;
    const gr = Number(g('ນ້ຳໜັກ (g)')) || 0, paid = Number(g('ຍອດໂອນ (ກີບ)')) || 0;
    gold.bills++; gold.grams += gr; gold.paid += paid;
    gold.list.push({ id: g('ເລກບິນ'), name: String(g('ຊື່ລູກຄ້າ') || ''), phone: String(g('ເບີໂທ') || '').replace(/^'/, ''), item: String(g('ລາຍການ') || ''), grams: gr, paid: paid });
  });
  const rows = saveRows_().filter(t => !test(t.name));
  rows.forEach(t => {
    if (t.type !== STYPE.RED || t.status !== SSTATUS.RED_WAIT) return;
    const gr = Number(t.grams) || 0;
    gold.bills++; gold.grams += gr; gold.paid += t.amount;
    gold.list.push({ id: t.id, name: String(t.name || ''), phone: t.phone, item: String(t.item || '') + ' (ແລກຈາກເງິນອອມ)', grams: gr, paid: t.amount });
  });
  const by = {};
  rows.forEach(t => { const k = phone8_(t.phone); (by[k] = by[k] || []).push(t); });
  const money = { total: 0, pending: 0, people: 0, list: [] };
  Object.keys(by).forEach(k => {
    const b = saveBalance_(by[k]);
    money.pending += b.pending;
    if (b.balance > 0) { money.total += b.balance; money.people++; const l = by[k][by[k].length - 1]; money.list.push({ name: String(l.name || ''), phone: l.phone, balance: b.balance }); }
  });
  money.list.sort((a, b) => b.balance - a.balance);
  gold.grams = Math.round(gold.grams * 1000) / 1000;
  return { gold: gold, money: money, total: gold.paid + money.total };
}

// ---------- ລຶບບັນຊີລູກຄ້າ ຈາກໜ້າພະນັກງານ (24/12/2026) ----------
// ລຶບໄດ້ສະເພາະຄົນທີ່ສົ່ງຄຳຂໍລຶບບັນຊີມາແລ້ວ (ຊີດ "ຄຳຂໍລຶບບັນຊີ" ສະຖານະ ລໍຖ້າລຶບ) · ພະນັກງານຕ້ອງພິມ 4 ໂຕທ້າຍເບີຢືນຢັນ
// ລຶບ: ແຖວສະມາຊິກ + ຮູບໃບໜ້າ, ຮູບໃບເສັດ + ແຖວໃບເສັດ, ໃນບິນ ແລະ ລາຍການອອມ ລ້າງ ວັນເກີດ ບ້ານ ເມືອງ ແຂວງ ຮູບ pin
// ເກັບໄວ້ (ຫຼັກຖານການຊື້ຂາຍ): ຊື່ ເບີ ຍອດເງິນ ນ້ຳໜັກ ສະລິບ ແລະ ແຕ້ມ · ຫຼັງລຶບ ລູກຄ້າເຂົ້າລະບົບບໍ່ໄດ້ (ສະໝັກໃໝ່ໄດ້)
const DEL_SHEET = 'ຄຳຂໍລຶບບັນຊີ';
function delSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(DEL_SHEET);
  if (!sh) { sh = ss.insertSheet(DEL_SHEET); sh.appendRow(['ເວລາຂໍ', 'ຊື່', 'ເບີໂທ', 'ຈຳນວນບິນ', 'ສະຖານະ']); sh.setFrozenRows(1); }
  return sh;
}
function driveTrash_(url) {
  const m = /\/d\/([A-Za-z0-9_-]{20,})/.exec(String(url || '')) || /[?&]id=([A-Za-z0-9_-]{20,})/.exec(String(url || ''));
  if (!m) return 0;
  try { DriveApp.getFileById(m[1]).setTrashed(true); return 1; } catch (e) { return 0; }
}
function staffDelList_(b) {
  staffAuth_(b.pin);
  const sh = delSheet_(), last = sh.getLastRow();
  if (last < 2) return { list: [] };
  const f = d => (d instanceof Date) ? Utilities.formatDate(d, CFG.TZ, 'dd/MM/yyyy HH:mm') : String(d || '');
  const list = sh.getRange(2, 1, last - 1, 5).getValues().map((r, i) => ({ row: i + 2, at: f(r[0]), name: String(r[1] || ''), phone: String(r[2] || '').replace(/^'/, ''), status: String(r[4] || '') }))
    .filter(x => x.status === 'ລໍຖ້າລຶບ').map(x => {
      const p8 = phone8_(x.phone), a = accountOf_(p8), sv = saveBalance_(saveRows_().filter(t => phone8_(t.phone) === p8));
      return Object.assign(x, { bills: a.n || 0, saveBal: sv.balance || 0 });
    });
  return { list: list.reverse() };
}
function staffDelDo_(b) {
  const staff = staffAuth_(b.pin);
  const p8 = phone8_(b.phone);
  if (p8.length < 8) throw new Error('ເບີໂທບໍ່ຖືກຕ້ອງ');
  if (String(b.confirm || '') !== p8.slice(-4)) throw new Error('ພິມ 4 ໂຕທ້າຍເບີໂທໃຫ້ຖືກ ເພື່ອຢືນຢັນການລຶບ');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ds = delSheet_(), dl = ds.getLastRow();
    const reqs = dl > 1 ? ds.getRange(2, 1, dl - 1, 5).getValues().map((r, i) => ({ row: i + 2, phone: r[2], status: String(r[4] || '') })).filter(x => phone8_(x.phone) === p8 && x.status === 'ລໍຖ້າລຶບ') : [];
    if (!reqs.length) throw new Error('ເບີນີ້ບໍ່ມີຄຳຂໍລຶບບັນຊີ (ລຶບໄດ້ສະເພາະຄົນທີ່ຂໍລຶບໃນແອັບ)');
    const done = { member: 0, photos: 0, receipts: 0, bills: 0, saves: 0 };
    // ສະມາຊິກ + ຮູບໃບໜ້າ (ລຶບຈາກລຸ່ມຂຶ້ນເທິງ)
    const ms = memberSheet_(), ml = ms.getLastRow();
    if (ml > 1) {
      const mr = ms.getRange(2, 1, ml - 1, MHEAD.length).getValues();
      for (let i = mr.length - 1; i >= 0; i--) if (phone8_(mr[i][2]) === p8) { done.photos += driveTrash_(mr[i][4]); if (mr[i][10]) done.photos += driveTrash_(mr[i][10]); ms.deleteRow(i + 2); done.member++; }
    }
    // ໃບເສັດ
    const rs = receiptSheet_(), rl = rs.getLastRow();
    if (rl > 1) {
      const rr = rs.getRange(2, 1, rl - 1, RHEAD.length).getValues();
      for (let i = rr.length - 1; i >= 0; i--) if (phone8_(rr[i][1]) === p8) {
        try { if (rr[i][5]) { DriveApp.getFileById(String(rr[i][5])).setTrashed(true); done.photos++; } } catch (e) {}
        rs.deleteRow(i + 2); done.receipts++;
      }
    }
    // ບິນ: ລ້າງຂໍ້ມູນສ່ວນຕົວ ເກັບຍອດຊື້ຂາຍໄວ້
    const os = orders_(), ol = os.getLastRow();
    if (ol > 1) {
      const orr = os.getRange(2, 1, ol - 1, HEAD.length).getValues();
      orr.forEach((r, i) => {
        if (phone8_(r[COL['ເບີໂທ'] - 1]) !== p8) return;
        done.photos += driveTrash_(r[COL['ຮູບລູກຄ້າ'] - 1]);
        ['ວັນເດືອນປີເກີດ', 'ບ້ານ', 'ເມືອງ', 'ແຂວງ', 'ຮູບລູກຄ້າ', 'pin'].forEach(h => os.getRange(i + 2, COL[h]).clearContent());
        const nc = os.getRange(i + 2, COL['ໝາຍເຫດແອັດມິນ']);
        nc.setValue((nc.getValue() ? nc.getValue() + ' | ' : '') + 'ລຶບຂໍ້ມູນສ່ວນຕົວຕາມຄຳຂໍ ' + staff);
        done.bills++;
      });
    }
    // ລາຍການອອມເງິນ: ລ້າງ pin
    const ss = saveSheet_(), sl = ss.getLastRow();
    if (sl > 1) {
      const sr = ss.getRange(2, 1, sl - 1, SHEAD.length).getValues();
      sr.forEach((r, i) => { if (phone8_(r[SCOL['ເບີໂທ'] - 1]) === p8) { ss.getRange(i + 2, SCOL['pin']).clearContent(); done.saves++; } });
    }
    const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
    reqs.forEach(x => ds.getRange(x.row, 5).setValue('ລຶບແລ້ວ ' + when + ' ໂດຍ ' + staff));
    CacheService.getScriptCache().remove('acc_' + p8);
    SpreadsheetApp.flush();
    return { staff: staff, done: done };
  } finally { lock.releaseLock(); }
}

const RHEAD = ['ເວລາ', 'ເບີໂທ', 'ຊື່ລູກຄ້າ', 'ໝາຍເຫດ', 'ຮູບ', 'fileId', 'ລຶບແລ້ວ'];
function receiptSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(RECEIPT.SHEET);
  if (!sh) {
    sh = ss.insertSheet(RECEIPT.SHEET);
    sh.getRange(1, 1, 1, RHEAD.length).setValues([RHEAD]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
    sh.setFrozenRows(1); sh.hideColumns(6);
  }
  return sh;
}
function receiptRows_(p8) {
  const sh = receiptSheet_(), last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, RHEAD.length).getValues().map((r, i) => ({ row: i + 2, at: r[0], phone: r[1], note: r[3], fileId: r[5], del: r[6] }))
    .filter(x => phone8_(x.phone) === p8 && !x.del);
}
function receiptAdd_(b) {
  const p8 = custAuth_(b.phone, b.pin);
  const img = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.image || ''));
  if (!img) throw new Error('ກະລຸນາເລືອກຮູບໃບເສັດ');
  const bytes = Utilities.base64Decode(img[3]);
  if (bytes.length > CFG.MAX_IMAGE_BYTES) throw new Error('ຮູບໃຫຍ່ເກີນໄປ');
  if (receiptRows_(p8).length >= RECEIPT.MAX) throw new Error('ເກັບໃບເສັດໄດ້ສູງສຸດ ' + RECEIPT.MAX + ' ໃບ ກະລຸນາລຶບໃບເກົ່າກ່ອນ');
  limit_('rcp_' + p8, 30, 3600, 'ເພີ່ມໃບເສັດຫຼາຍເກີນໄປ ກະລຸນາລໍຖ້າ 1 ຊົ່ວໂມງ');
  const it = DriveApp.getFoldersByName(RECEIPT.FOLDER);
  const fd = it.hasNext() ? it.next() : DriveApp.createFolder(RECEIPT.FOLDER);
  const now = new Date();
  const file = fd.createFile(Utilities.newBlob(bytes, img[1], p8 + '-' + Utilities.formatDate(now, CFG.TZ, 'yyyyMMdd-HHmmss') + '.jpg'));
  const acc = accountOf_(p8);
  receiptSheet_().appendRow([now, "'" + (acc.phone || p8), acc.name, text_(b.note, 120), file.getUrl(), file.getId(), '']);
  return receiptList_(b);
}
function receiptList_(b) {
  const p8 = custAuth_(b.phone, b.pin);
  const fmt = d => (d instanceof Date) ? Utilities.formatDate(d, CFG.TZ, 'dd/MM/yyyy HH:mm') : String(d || '');
  return { receipts: receiptRows_(p8).reverse().map(x => ({ id: x.fileId, at: fmt(x.at), note: String(x.note || '') })) };
}
function receiptGet_(b) {
  const p8 = custAuth_(b.phone, b.pin);
  const x = receiptRows_(p8).find(r => r.fileId === String(b.id || ''));
  if (!x) throw new Error('ບໍ່ພົບໃບເສັດ');
  const blob = DriveApp.getFileById(x.fileId).getBlob();
  return { image: 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes()) };
}
function receiptDel_(b) {
  const p8 = custAuth_(b.phone, b.pin);
  const x = receiptRows_(p8).find(r => r.fileId === String(b.id || ''));
  if (!x) throw new Error('ບໍ່ພົບໃບເສັດ');
  receiptSheet_().getRange(x.row, 7).setValue(Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm'));
  try { DriveApp.getFileById(x.fileId).setTrashed(true); } catch (e) {}
  return receiptList_(b);
}

function profile_(b) {
  const p8 = phone8_(b.phone), pin = String(b.pin || '');
  if (p8.length < 8 || !/^[0-9]{4,6}$/.test(pin)) throw new Error('ກະລຸນາໃສ່ເບີໂທ ແລະ PIN 6 ຕົວເລກ');
  const cache = CacheService.getScriptCache(), key = 'fail_' + p8;
  const fails = Number(cache.get(key) || 0);
  if (fails >= 5) throw new Error('ໃສ່ PIN ຜິດຫຼາຍເທື່ອ ກະລຸນາລໍຖ້າ 15 ນາທີ ຫຼື ທັກແອັດມິນ WhatsApp 020 9717 0747');
  loginGate_();
  const h = pinHash_(p8, pin);
  // ບິນສັ່ງຊື້
  const orders = [];
  const sh = orders_(), last = sh.getLastRow();
  if (last > 1) {
    sh.getRange(2, 1, last - 1, HEAD.length).getValues().forEach((r, i) => {
      if (phone8_(r[COL['ເບີໂທ'] - 1]) === p8 && r[COL['pin'] - 1] === h) {
        const po = publicOrder_(rowObj_(r, i + 2));
        orders.push(Object.assign(po, { t: r[COL['token'] - 1] }, po.status === STATUS.READY ? { qrKey: qrKey_(po.bill) } : {}));
      }
    });
  }
  orders.reverse();
  // ບັນຊີເງິນເກົ່າ
  let savings = null, name = orders.length ? orders[0].name : '';
  const mine = saveRows_().filter(t => phone8_(t.phone) === p8 && t.pin === h);
  if (mine.length) {
    const bal = saveBalance_(mine), ref = saveRef_();
    savings = { balance: bal.balance, pending: bal.pending, perGram: ref.perGram, priceAt: ref.at, cap: ref.cap, count: mine.length };
    name = mine[mine.length - 1].name || name;
  }
  const mem = memberOf_(p8);
  const isMember = !!(mem && mem.pin === h);
  if (isMember && mem.name) name = mem.name; // ຊື່ທີ່ລູກຄ້າແກ້ໃນ ຂໍ້ມູນສ່ວນຕົວ ມາກ່ອນ
  if (!orders.length && !savings && !isMember) {
    cache.put(key, String(fails + 1), 900); loginFail_();
    throw new Error('ບໍ່ພົບບັນຊີ ກວດເບີໂທ ແລະ PIN ອີກຄັ້ງ · ຍັງບໍ່ເປັນສະມາຊິກ ກົດ ສະໝັກສະມາຊິກໃໝ່');
  }
  cache.remove(key);
  return { name: name, orders: orders, savings: savings, alerts: deviceSeen_(p8, b.dev, b.devName), points: pointsOf_(p8), member: memberCode_(p8), hasFace: !!faceUrl_(p8), hasInfo: hasInfo_(p8), sell: sellState_() };
}


// =====================================================================
// ---------- ສຳຮອງຂໍ້ມູນອັດຕະໂນມັດທຸກມື້ ----------
// ຕິດຕັ້ງຄັ້ງດຽວ: ເລືອກຟັງຊັນ installBackup ແລ້ວກົດ Run (ອະນຸຍາດສິດ Google Drive)
// ທຸກມື້ເວລາ 23:00 ຈະເກັບໄຟລ໌ຊີດນີ້ເປັນໄຟລ໌ Excel (.xlsx) ໄວ້ໃນໂຟນເດີ "ສຳຮອງຂໍ້ມູນ Litpasong" ໃນ Drive
// ເປັນ .xlsx (ບໍ່ແມ່ນ Google Sheet) ເພື່ອບໍ່ໃຫ້ສັບສົນກັບຊີດຕົວຈິງ ແລະ ບໍ່ມີ Apps Script ຕິດມາ (Toby 27/11/2026)
// ເກັບໄວ້ແຕ່ 2 ໄຟລ໌ລ່າສຸດ (ມື້ນີ້ ແລະ ມື້ວານ) ໄຟລ໌ເກົ່າກວ່ານັ້ນຍ້າຍໄປຖັງຂີ້ເຫຍື້ອ ບໍ່ໃຫ້ລົກ (Toby 1/12/2026)
// ປ່ຽນ 30/12/2026 (Toby ຂໍເປີດສຳຮອງຄືນ): ເກັບ 14 ມື້ລ່າສຸດ + ໄຟລ໌ວັນທີ 1 ຂອງທຸກເດືອນ 12 ເດືອນ (ລວມບໍ່ເກີນ ~26 ໄຟລ໌)
// ຖ້າຄືນໃດສຳຮອງບໍ່ສຳເລັດ ສົ່ງອີເມວເຕືອນແອັດມິນ
// ກູ້ຂໍ້ມູນ: ເປີດໄຟລ໌ສຳຮອງຂອງມື້ທີ່ຕ້ອງການ ແລ້ວກັອບປີ້ແຖວທີ່ຕ້ອງການກັບມາ
// =====================================================================
const BACKUP = { FOLDER: 'ສຳຮອງຂໍ້ມູນ Litpasong', KEEP_DAYS: 14, KEEP_MONTHS: 12, HOUR: 23 };

function installBackup() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'dailyBackup')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailyBackup').timeBased().everyDays(1).atHour(BACKUP.HOUR).inTimezone(CFG.TZ).create();
  const name = dailyBackup();
  Logger.log('ຕິດຕັ້ງສຳຮອງທຸກມື້ເວລາ ' + BACKUP.HOUR + ':00 ແລ້ວ · ສຳຮອງທຳອິດ: ' + name);
  return name;
}

// ປິດການສຳຮອງໃນ Drive (Toby 1/12/2026: ບໍ່ຢາກໃຫ້ມີໄຟລ໌ສຳຮອງຂຶ້ນໃນ Google Sheets ເພາະສັບສົນ)
// ເລືອກ stopDriveBackup ແລ້ວກົດ Run ເທື່ອດຽວ: ລຶບຕົວຕັ້ງເວລາ ແລະ ຍ້າຍໄຟລ໌ສຳຮອງທັງໝົດໄປຖັງຂີ້ເຫຍື້ອ
// ຖ້າເຜີລຶບຂໍ້ມູນ ໃຫ້ໃຊ້ ໄຟລ໌ → ປະຫວັດເວີຊັນ ໃນ Google Sheet ຫຼື ໄຟລ໌ສຳຮອງໃນ Mac (ທຸກວັນອາທິດ)
function stopDriveBackup() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'dailyBackup')
    .forEach(t => ScriptApp.deleteTrigger(t));
  let n = 0;
  const it = DriveApp.getFoldersByName(BACKUP.FOLDER);
  while (it.hasNext()) {
    const folder = it.next(), files = folder.getFiles();
    while (files.hasNext()) {
      const f = files.next();
      if (f.getName().indexOf('ສຳຮອງ ') === 0) { try { f.setTrashed(true); n++; } catch (e) {} }
    }
    try { folder.setTrashed(true); } catch (e) {}
  }
  Logger.log('ປິດການສຳຮອງໃນ Drive ແລ້ວ · ຍ້າຍໄຟລ໌ໄປຖັງຂີ້ເຫຍື້ອ ' + n + ' ໄຟລ໌');
  return n;
}

// ສົ່ງອອກ Google Sheet ເປັນໄຟລ໌ .xlsx
function xlsxBlob_(id, name) {
  const r = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + id + '/export?format=xlsx', {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true,
  });
  if (r.getResponseCode() !== 200) throw new Error('export xlsx ' + r.getResponseCode());
  return r.getBlob().setName(name + '.xlsx');
}

function dailyBackup() {
  try {
    const ss = SpreadsheetApp.getActive();
    // ບໍ່ເອົາໂຟນເດີທີ່ຢູ່ໃນຖັງຂີ້ເຫຍື້ອ (stopDriveBackup ເຄີຍຍ້າຍໄປ 1/12/2026)
    const it = DriveApp.searchFolders("title = '" + BACKUP.FOLDER + "' and trashed = false");
    const folder = it.hasNext() ? it.next() : DriveApp.createFolder(BACKUP.FOLDER);
    const name = 'ສຳຮອງ ' + ss.getName() + ' ' + Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd HHmm');
    folder.createFile(xlsxBlob_(ss.getId(), name));
    backupPrune_(folder);
    return name;
  } catch (e) {
    mailAdmin_('⚠️ ສຳຮອງຂໍ້ມູນ Litpasong ບໍ່ສຳເລັດ', 'ສຳຮອງຂໍ້ມູນອັດຕະໂນມັດບໍ່ສຳເລັດ: ' + e + '\n\nເປີດ Apps Script ເລືອກ dailyBackup ແລ້ວກົດ Run ລອງໃໝ່ ຫຼື ແຈ້ງ Claude');
    throw e;
  }
}

// ເກັບ: ໄຟລ໌ລ່າສຸດຂອງແຕ່ລະມື້ ພາຍໃນ 14 ມື້ + ໄຟລ໌ວັນທີ 1 ຂອງເດືອນ ພາຍໃນ 12 ເດືອນ · ທີ່ເຫຼືອຍ້າຍໄປຖັງຂີ້ເຫຍື້ອ (ກູ້ຄືນໄດ້ 30 ມື້)
function backupPrune_(folder) {
  const todayKey = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd');
  const today = new Date(todayKey + 'T00:00:00');
  const files = folder.getFiles(), byDay = {};
  while (files.hasNext()) {
    const f = files.next(), m = /(\d{4})-(\d{2})-(\d{2}) \d{4}(\.xlsx)?$/.exec(f.getName());
    if (f.getName().indexOf('ສຳຮອງ ') !== 0 || !m) continue; // ໄຟລ໌ອື່ນ ບໍ່ແຕະ
    const k = m[1] + '-' + m[2] + '-' + m[3];
    (byDay[k] = byDay[k] || []).push(f);
  }
  Object.keys(byDay).forEach(k => {
    const list = byDay[k].sort((x, y) => y.getDateCreated().getTime() - x.getDateCreated().getTime());
    const age = Math.round((today - new Date(k + 'T00:00:00')) / 86400000);
    const keepDay = age <= BACKUP.KEEP_DAYS || (k.slice(8) === '01' && age <= BACKUP.KEEP_MONTHS * 31);
    list.slice(keepDay ? 1 : 0).forEach(f => { try { f.setTrashed(true); } catch (e) {} });
  });
}


// =====================================================================
// ---------- ປຸ່ມປິດລະບົບສຸກເສີນ (ແທັບ "ຕັ້ງຄ່າລະບົບ" ໃນຊີດ) ----------
// ເລືອກ "ປິດ" ໃນຊ່ອງ B2 → ລະບົບອອນລາຍ (ສັ່ງຊື້ ແນບສະລິບ ເບິ່ງບິນ ເຂົ້າສູ່ລະບົບ) ຢຸດທັນທີ
// ລາຄາຄຳຍັງສະແດງໃນເວັບ ແລະ ແອັບຕາມປົກກະຕິ · ເລືອກ "ເປີດ" ເພື່ອເປີດຄືນ
// ແທັບນີ້ສ້າງເອງອັດຕະໂນມັດ ເທື່ອທຳອິດທີ່ມີຄົນເປີດເວັບ ຫຼື ແອັບ
// =====================================================================
const SWITCH = { SHEET: 'ຕັ້ງຄ່າລະບົບ', OPEN: 'ເປີດ', CLOSED: 'ປິດ',
  MSG: 'ລະບົບອອນລາຍປິດຊົ່ວຄາວ ກະລຸນາມາທີ່ຮ້ານ ຫຼື ທັກ WhatsApp / ໂທ 020 9717 0747' };

function switchSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SWITCH.SHEET);
  if (sh) return sh;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return null;
  try {
    sh = ss.getSheetByName(SWITCH.SHEET);
    if (sh) return sh;
    sh = ss.insertSheet(SWITCH.SHEET);
    sh.getRange('A1:B1').setValues([['ຕັ້ງຄ່າ', 'ຄ່າ']]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fbf1df');
    sh.getRange('A2:B3').setValues([
      ['ລະບົບສັ່ງຊື້ອອນລາຍ (ເລືອກ ປິດ ເມື່ອມີບັນຫາ)', SWITCH.OPEN],
      ['ຂໍ້ຄວາມເຖິງລູກຄ້າ ຕອນປິດລະບົບ', SWITCH.MSG],
    ]);
    sh.getRange('B2').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList([SWITCH.OPEN, SWITCH.CLOSED], true).build())
      .setFontWeight('bold').setFontSize(14);
    sh.setColumnWidth(1, 320); sh.setColumnWidth(2, 520);
    sh.setFrozenRows(1);
    return sh;
  } finally {
    lock.releaseLock();
  }
}

function switchGate_() {
  const sh = switchSheet_();
  if (!sh) return;
  const v = sh.getRange('B2:B3').getDisplayValues();
  if (String(v[0][0]).trim() === SWITCH.CLOSED) throw new Error(String(v[1][0]).trim() || SWITCH.MSG);
}

// =====================================================================
// ---------- ຢືນຢັນສະລິບອັດຕະໂນມັດ (Toby 31/12/2026) ----------
// ເປີດເປັນຊ່ວງສັ້ນໆ ຈາກໜ້າພະນັກງານ (1–4 ຊົ່ວໂມງ ແລ້ວປິດເອງ) ຕອນບໍ່ວ່າງກວດ
// ຢືນຢັນໃຫ້ເມື່ອ: ກວດສະລິບ ✅ ຄົບທັງ 4 ຂໍ້ (ຍອດ ຜູ້ຮັບ ເວລາ ເລກອ້າງອີງບໍ່ຊ້ຳ) · ບໍ່ແນບຊ້າ · ຍອດບໍ່ເກີນ AUTO.MAX
// ທຸກລາຍການທີ່ລະບົບຢືນຢັນ ຕິດປ້າຍ AUTO.TAG ໃນໝາຍເຫດ → ຕ້ອງກວດ BCEL ພາຍຫຼັງ (ໜ້າພະນັກງານ) · ມອບຄຳບໍ່ໄດ້ຈົນກວ່າຈະກົດກວດ BCEL ແລ້ວ
// ສະລິບປອມ ລະບົບອາດຢືນຢັນຜິດໄດ້ ຈຶ່ງຈຳກັດຍອດ ແລະ ເວລາ
// =====================================================================
const AUTO = { PROP: 'AUTO_UNTIL', MAX: 2000000, MAX_HOURS: 4, CLOSE: '19:00', ROW: 4, LABEL: '🤖 ຢືນຢັນສະລິບອັດຕະໂນມັດ (ເລືອກ ເປີດ ເມື່ອບໍ່ວ່າງ)',
  OPTS: ['ປິດ', 'ເປີດ 1 ຊົ່ວໂມງ', 'ເປີດ 2 ຊົ່ວໂມງ', 'ເປີດ 3 ຊົ່ວໂມງ', 'ເປີດ 4 ຊົ່ວໂມງ', 'ເປີດຮອດປິດຮ້ານ 19:00'], TAG: '🤖 ລະບົບຢືນຢັນອັດຕະໂນມັດ', OK: '✓ ກວດ BCEL ແລ້ວ' };

function autoUntil_() { return Number(PropertiesService.getScriptProperties().getProperty(AUTO.PROP) || 0); }
function autoState_() {
  try { const c = CacheService.getScriptCache(); if (!c.get('autoRow')) { autoSheetEnsure_(); c.put('autoRow', '1', 21600); } } catch (e) {}
  let u = autoUntil_();
  if (u && Date.now() >= u) { PropertiesService.getScriptProperties().deleteProperty(AUTO.PROP); autoSheetWrite_(0, 'ໝົດເວລາ'); u = 0; }
  return { on: Date.now() < u, until: u, untilText: u ? Utilities.formatDate(new Date(u), CFG.TZ, 'HH:mm') : '', max: AUTO.MAX, closeAt: AUTO.CLOSE };
}
// ຕົວເລືອກ ເປີດ/ປິດ ໃນແທັບ "ຕັ້ງຄ່າລະບົບ" ແຖວ 4 (Toby 31/12/2026)
function autoChoiceUntil_(v) {
  v = String(v || '');
  if (v.indexOf('ຮອດ') >= 0) {
    const t = new Date(Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd') + 'T' + AUTO.CLOSE + ':00+07:00').getTime();
    return t > Date.now() ? t : 0;
  }
  const h = Number((/(\d+)/.exec(v) || [])[1] || 0);
  return h > 0 ? Date.now() + Math.min(h, AUTO.MAX_HOURS) * 3600000 : 0;
}
function autoSheetEnsure_() {
  const sh = switchSheet_(); if (!sh) return null;
  if (String(sh.getRange(AUTO.ROW, 1).getValue()) !== AUTO.LABEL) {
    sh.getRange(AUTO.ROW, 1, 2, 2).setValues([[AUTO.LABEL, AUTO.OPTS[0]], ['ສະຖານະ ຢືນຢັນອັດຕະໂນມັດ (ລະບົບຂຽນເອງ)', 'ປິດ']]);
    sh.getRange(AUTO.ROW, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(AUTO.OPTS, true).build()).setFontWeight('bold').setFontSize(14);
    sh.getRange(AUTO.ROW, 1).setNote('ເລືອກ "ເປີດ…" ເມື່ອບໍ່ວ່າງກວດສະລິບ: ລະບົບຢືນຢັນໃຫ້ເອງສະເພາະສະລິບ ✅ ຕົງຄົບ 4 ຂໍ້ ຍອດບໍ່ເກີນ ' + kipTxt_(AUTO.MAX) + ' ກີບ · ຮອດເວລາແລ້ວປິດເອງ · ວ່າງແລ້ວກວດ BCEL ໃນໜ້າພະນັກງານ');
  }
  return sh;
}
function autoSheetWrite_(until, why) {
  try {
    const sh = autoSheetEnsure_(); if (!sh) return;
    if (!until) sh.getRange(AUTO.ROW, 2).setValue(AUTO.OPTS[0]);
    sh.getRange(AUTO.ROW + 1, 2).setValue(until ? '🤖 ເປີດຢູ່ ຮອດ ' + Utilities.formatDate(new Date(until), CFG.TZ, 'dd/MM HH:mm')
      : 'ປິດ' + (why ? ' (' + why + ' ' + Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM HH:mm') + ')' : ''));
  } catch (e) {}
}
function autoFromSheet_(sh, v) {
  const u = autoChoiceUntil_(v), P = PropertiesService.getScriptProperties();
  if (u) P.setProperty(AUTO.PROP, String(u)); else P.deleteProperty(AUTO.PROP);
  if (!u && String(v).indexOf('ຮອດ') >= 0) { sh.getRange(AUTO.ROW, 2).setValue(AUTO.OPTS[0]); sh.getRange(AUTO.ROW + 1, 2).setValue('ປິດ (ເລີຍ ' + AUTO.CLOSE + ' ແລ້ວ)'); return; }
  sh.getRange(AUTO.ROW + 1, 2).setValue(u ? '🤖 ເປີດຢູ່ ຮອດ ' + Utilities.formatDate(new Date(u), CFG.TZ, 'dd/MM HH:mm') : 'ປິດ');
}
function autoPending_(note) { const n = String(note || ''); return n.indexOf(AUTO.TAG) >= 0 && n.indexOf(AUTO.OK) < 0 && n.indexOf('❌ ເງິນບໍ່ເຂົ້າ') < 0; }

function autoTry_(kind, sh, row, chk, amount, late) {
  try {
    if (Date.now() >= autoUntil_() || !chk || chk.level !== 'ok' || late || !(amount > 0) || amount > AUTO.MAX) return false;
    const C = kind === 'bill' ? COL : SCOL;
    const stc = sh.getRange(row, C['ສະຖານະ']);
    const from = String(stc.getValue()), to = kind === 'bill' ? STATUS.READY : SSTATUS.DEP_OK;
    stc.setValue(to);
    stamp_(sh.getRange(row, kind === 'bill' ? COL['ເວລາຢືນຢັນເງິນ'] : SCOL['ເວລາຢືນຢັນ']));
    const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm:ss');
    try { const old = stc.getNote(); stc.setNote((old ? old + '\n' : '') + when + '  ' + from + ' → ' + to + '  (' + AUTO.TAG + ')'); } catch (e) {}
    const nc = sh.getRange(row, C['ໝາຍເຫດແອັດມິນ']);
    nc.setValue(((nc.getValue() || '') + ' ' + AUTO.TAG + ' ' + when.slice(0, 16) + ' · ລໍຖ້າກວດ BCEL').trim());
    bcelTick_(sh, row, false);
    SpreadsheetApp.flush();
    if (kind === 'bill') bigBill_(sh, row);
    return true;
  } catch (e) { return false; }
}
function autoChk_(chk) {
  const head = '🤖 ລະບົບຢືນຢັນໃຫ້ອັດຕະໂນມັດແລ້ວ (ສະລິບຕົງຄົບ) · ກວດເງິນເຂົ້າ BCEL ພາຍຫຼັງ';
  return Object.assign({}, chk, { head: head, text: head + ' | ' + chk.items.join(' · '), short: '🤖 ຢືນຢັນອັດຕະໂນມັດແລ້ວ · ກວດ BCEL ພາຍຫຼັງ' });
}
// ຖອນເງິນ / ແລກຄຳ: ເຕືອນຖ້າລູກຄ້າມີເງິນຝາກທີ່ລະບົບຢືນຢັນ ແຕ່ຍັງບໍ່ໄດ້ກວດ BCEL
function autoWarn_(phone) {
  try {
    const p8 = phone8_(phone);
    const xs = saveRows_().filter(x => phone8_(x.phone) === p8 && autoPending_(x.note));
    if (!xs.length) return '';
    return '⚠️ ລູກຄ້າມີເງິນຝາກທີ່ລະບົບຢືນຢັນອັດຕະໂນມັດ ຍັງບໍ່ໄດ້ກວດ BCEL: ' + xs.map(x => x.id + ' ' + kipTxt_(x.amount)).join(', ') + ' · ກວດກ່ອນຈ່າຍ\n';
  } catch (e) { return ''; }
}
function autoList_() {
  const out = [], since = Date.now() - 7 * 86400000;
  const add = (kind, sh, C) => {
    const last = sh.getLastRow(); if (last < 2) return;
    sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues().forEach((r, i) => {
      const note = r[C['ໝາຍເຫດແອັດມິນ'] - 1];
      if (!autoPending_(note)) return;
      const t = r[C[kind === 'bill' ? 'ເວລາສັ່ງ' : 'ເວລາ'] - 1];
      if (t instanceof Date && t.getTime() < since) return;
      out.push({ id: r[0], kind: kind, name: r[C['ຊື່ລູກຄ້າ'] - 1], phone: String(r[C['ເບີໂທ'] - 1]).replace(/^'/, ''),
        amount: Number(r[C[kind === 'bill' ? 'ຍອດໂອນ (ກີບ)' : 'ຈຳນວນເງິນ (ກີບ)'] - 1]) || 0,
        item: kind === 'bill' ? r[COL['ລາຍການ'] - 1] : 'ອອມເປັນເງິນ', status: r[C['ສະຖານະ'] - 1],
        check: String(r[C['ຜົນກວດສະລິບ'] - 1] || ''),
        time: t instanceof Date ? Utilities.formatDate(t, CFG.TZ, 'dd/MM HH:mm') : String(t || '') });
    });
  };
  add('bill', orders_(), COL); add('save', saveSheet_(), SCOL);
  return out;
}
function staffAutoSet_(b) {
  const staff = staffAuth_(b.pin);
  const u = b.hours === 'close' ? autoChoiceUntil_('ຮອດ') : autoChoiceUntil_(String(Number(b.hours) || 0));
  const h = !!u;
  const P = PropertiesService.getScriptProperties();
  if (u) P.setProperty(AUTO.PROP, String(u)); else P.deleteProperty(AUTO.PROP);
  if (u) { try { const sh = autoSheetEnsure_(); sh.getRange(AUTO.ROW, 2).setValue(b.hours === 'close' ? AUTO.OPTS[5] : 'ເປີດ ' + Number(b.hours) + ' ຊົ່ວໂມງ'); } catch (e) {} }
  autoSheetWrite_(u, u ? '' : 'ປິດໂດຍ ' + staff);
  const st = autoState_();
  if (b.hours && !u) throw new Error('ເລີຍເວລາປິດຮ້ານ ' + AUTO.CLOSE + ' ແລ້ວ · ເລືອກເປັນຊົ່ວໂມງແທນ');
  mailAdmin_((h ? '🤖 ເປີດ' : '⏹ ປິດ') + 'ຢືນຢັນສະລິບອັດຕະໂນມັດ', (h ? 'ເປີດໂດຍ ' + staff + ' ຮອດ ' + st.untilText + ' (ສູງສຸດ ' + kipTxt_(AUTO.MAX) + ' ກີບ/ລາຍການ)' : 'ປິດໂດຍ ' + staff));
  return { auto: st, staff: staff };
}
// ກວດ BCEL ແລ້ວ: ok=true → ເງິນເຂົ້າແທ້ · ok=false → ເງິນບໍ່ເຂົ້າ: ກັບໄປ "ລໍຖ້າກວດເງິນ" (ຖ້າຍັງບໍ່ມອບຄຳ)
function staffAutoOk_(b) {
  const staff = staffAuth_(b.pin);
  const id = String(b.id || '').trim().toUpperCase();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const bill = id.indexOf('LPS') === 0, sh = bill ? orders_() : saveSheet_(), C = bill ? COL : SCOL;
    const last = sh.getLastRow();
    const i = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0]).toUpperCase()).indexOf(id) : -1;
    if (i < 0) throw new Error('ບໍ່ພົບລາຍການ ' + id);
    const row = i + 2, nc = sh.getRange(row, C['ໝາຍເຫດແອັດມິນ']), stc = sh.getRange(row, C['ສະຖານະ']);
    if (!autoPending_(nc.getValue())) throw new Error('ລາຍການນີ້ກວດໄປແລ້ວ');
    const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
    if (b.ok) { nc.setValue(nc.getValue() + ' · ' + AUTO.OK + ' (' + staff + ' ' + when + ')'); bcelTick_(sh, row, true); return { id: id, ok: true }; }
    const st = String(stc.getValue()), back = bill ? STATUS.WAIT_CHECK : SSTATUS.DEP_CHECK;
    if (st !== (bill ? STATUS.READY : SSTATUS.DEP_OK)) throw new Error('ສະຖານະປ່ຽນໄປແລ້ວ (' + st + ') ແກ້ໃນຊີດເອງ');
    stc.setValue(back);
    try { const old = stc.getNote(); stc.setNote((old ? old + '\n' : '') + when + '  ' + st + ' → ' + back + '  (ເງິນບໍ່ເຂົ້າ: ' + staff + ')'); } catch (e) {}
    nc.setValue(nc.getValue() + ' · ❌ ເງິນບໍ່ເຂົ້າ BCEL (' + staff + ' ' + when + ') ກັບໄປລໍຖ້າກວດ');
    mailAdmin_('❌ ເງິນບໍ່ເຂົ້າ: ' + id, 'ລາຍການ ' + id + ' ທີ່ລະບົບຢືນຢັນອັດຕະໂນມັດ ເງິນບໍ່ເຂົ້າ BCEL · ກັບໄປ "' + back + '" ແລ້ວ · ກວດສະລິບ ອາດເປັນສະລິບປອມ');
    return { id: id, ok: false };
  } finally { lock.releaseLock(); }
}

// =====================================================================
// ---------- 🏦 ປິດບັນຊີປະຈຳວັນ (Toby 1/1/2027) ----------
// ບັນຊີ BCEL ແຍກໄວ້ສຳລັບແອັບຢ່າງດຽວ · ທຸກມື້ຕອນປິດຮ້ານ: ຍອດເປີດ + ເງິນເຂົ້າທີ່ຢືນຢັນ − ເງິນໂອນອອກ ± ເງິນເຈົ້າຂອງ = ຍອດທີ່ຄວນເປັນ
// ທຽບກັບຍອດຈິງໃນ BCEL (ພິມເອງ ຫຼື ແຄັບໜ້າຈໍໃຫ້ລະບົບອ່ານ) · ບັນທຶກໃນແທັບ RECON.SHEET
// ນັບເງິນເຂົ້າ: ຝາກເງິນ (ຢືນຢັນແລ້ວ) + ບິນຄຳ (ຈ່າຍແລ້ວ/ຮັບແລ້ວ/ຂາຍຄືນ) ຕາມວັນທີ່ໂອນ (ເວລາແນບສະລິບ, ບໍ່ມີ → ເວລາຢືນຢັນ) · ບໍ່ນັບເງິນສົດທີ່ຮ້ານ ແລະ ລາຍການທົດສອບ
// ນັບເງິນອອກ: ຖອນເງິນ "ຖອນແລ້ວ" ແບບໂອນ (ຈຳນວນ − ຄ່າທຳນຽມ) ຕາມເວລາຢືນຢັນ · ຂາຍຄືນໃຫ້ຮ້ານ ທີ່ມີສະລິບໂອນໃຫ້ລູກຄ້າ ຕາມເວລາຂາຍຄືນ
// =====================================================================
const RECON = { SHEET: 'ບັນຊີປະຈຳວັນ',
  HEAD: ['ວັນທີ', 'ຍອດເປີດ', 'ເງິນເຂົ້າ ອອມເງິນ', 'ເງິນເຂົ້າ ບິນຄຳ', 'ເງິນອອກ ຖອນ/ຂາຍຄືນ', 'ເຈົ້າຂອງໃສ່ເງິນ', 'ເງິນອອກອື່ນ (ເຈົ້າຂອງເອົາອອກ/ຄ່າທຳນຽມ)',
    'ຍອດທີ່ຄວນເປັນ', 'ຍອດຈິງ BCEL', 'ສ່ວນຕ່າງ', 'ຜົນ', 'ໝາຍເຫດ', 'ບັນທຶກໂດຍ', 'ເວລາບັນທຶກ', 'ລາຍການ'] };

function reconSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(RECON.SHEET);
  if (!sh) {
    sh = ss.insertSheet(RECON.SHEET);
    sh.getRange(1, 1, 1, RECON.HEAD.length).setValues([RECON.HEAD]).setFontWeight('bold').setBackground('#6e1423').setFontColor('#fff3d6').setWrap(true);
    sh.setFrozenRows(1);
    sh.getRange('B2:J1000').setNumberFormat('#,##0');
    sh.setColumnWidth(12, 260); sh.setColumnWidth(15, 420);
  }
  return sh;
}
function reconDay_(v) { const d = toDate_(v); return d ? Utilities.formatDate(d, CFG.TZ, 'yyyy-MM-dd') : ''; }

// ລາຍການເງິນເຂົ້າ/ອອກ ຂອງມື້ (yyyy-MM-dd)
function reconItems_(day) {
  const test = (...a) => a.some(x => /ທົດສອບ|ບໍ່ແມ່ນລູກຄ້າຈິງ/.test(String(x || '')));
  const cash = n => /ເງິນສົດທີ່ຮ້ານ/.test(String(n || ''));
  const ins = [], outs = [];
  const os = orders_(), ol = os.getLastRow();
  if (ol > 1) os.getRange(2, 1, ol - 1, HEAD.length).getValues().forEach(r => {
    const g = h => r[COL[h] - 1], st = String(g('ສະຖານະ')), note = g('ໝາຍເຫດແອັດມິນ');
    if (test(g('ຊື່ລູກຄ້າ'), note)) return;
    if ([STATUS.READY, STATUS.DONE, STATUS.SOLD].includes(st) && !cash(note) && reconDay_(g('ເວລາແນບສະລິບ') || g('ເວລາຢືນຢັນເງິນ')) === day)
      ins.push({ id: g('ເລກບິນ'), kind: 'bill', name: String(g('ຊື່ລູກຄ້າ') || ''), amount: Number(g('ຍອດໂອນ (ກີບ)')) || 0, auto: autoPending_(note) });
    // 📦 ຄ່າລາຍ ທີ່ລູກຄ້າໂອນ (ສົ່ງພັດສະດຸ) ນັບເປັນເງິນເຂົ້າ ມື້ທີ່ມອບຄຳ (Toby 02/01/2027)
    const lai = /ຄ່າລາຍ ໂອນ ([\d,]+)/.exec(String(note || ''));
    if (lai && st === STATUS.DONE && reconDay_(g('ເວລາຮັບຄຳ')) === day)
      ins.push({ id: g('ເລກບິນ') + ' ຄ່າລາຍ', kind: 'bill', name: String(g('ຊື່ລູກຄ້າ') || ''), amount: Number(lai[1].replace(/,/g, '')) || 0, auto: false });
    if (st === STATUS.SOLD && g('ສະລິບໂອນໃຫ້ລູກຄ້າ') && reconDay_(g('ເວລາຂາຍຄືນ')) === day)
      outs.push({ id: g('ເລກບິນ'), kind: 'sell', name: String(g('ຊື່ລູກຄ້າ') || ''), amount: Number(g('ລາຄາຮັບຊື້ຄືນ (ກີບ)')) || 0 });
  });
  saveRows_().forEach(t => {
    if (test(t.name, t.note)) return;
    if (t.type === STYPE.DEP && t.status === SSTATUS.DEP_OK && !cash(t.note) && reconDay_(t.slipAt || t.okAt) === day)
      ins.push({ id: t.id, kind: 'save', name: String(t.name || ''), amount: Number(t.amount) || 0, auto: autoPending_(t.note) });
    if (t.type === STYPE.WD && t.status === SSTATUS.WD_DONE && /ໂອນ/.test(String(t.payout || '')) && reconDay_(t.okAt) === day)
      outs.push({ id: t.id, kind: 'wd', name: String(t.name || ''), amount: (Number(t.amount) || 0) - (Number(t.fee) || 0) });
  });
  return { ins: ins, outs: outs };
}
function reconRows_() {
  const sh = reconSheet_(), last = sh.getLastRow();
  return last > 1 ? sh.getRange(2, 1, last - 1, RECON.HEAD.length).getValues().map((r, i) => ({ row: i + 2, day: r[0] instanceof Date ? Utilities.formatDate(r[0], CFG.TZ, 'yyyy-MM-dd') : String(r[0]), r: r })) : [];
}
function reconCalc_(day, opening, ownerIn, ownerOut) {
  const it = reconItems_(day);
  const sum = (xs, k) => xs.filter(x => !k || x.kind === k).reduce((a, x) => a + x.amount, 0);
  const inSave = sum(it.ins, 'save'), inBill = sum(it.ins, 'bill'), out = sum(it.outs);
  const expected = (Number(opening) || 0) + inSave + inBill - out + (Number(ownerIn) || 0) - (Number(ownerOut) || 0);
  return { day: day, opening: Number(opening) || 0, inSave: inSave, inBill: inBill, out: out, ownerIn: Number(ownerIn) || 0, ownerOut: Number(ownerOut) || 0, expected: expected, items: it };
}
function staffReconGet_(b) {
  const staff = staffAuth_(b.pin);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(String(b.day || '')) ? b.day : Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd');
  const rows = reconRows_();
  const saved = rows.find(x => x.day === day);
  const prev = rows.filter(x => x.day < day).sort((a, c) => a.day < c.day ? -1 : 1).pop();
  const opening = saved ? Number(saved.r[1]) || 0 : prev ? Number(prev.r[8]) || 0 : null;
  const c = reconCalc_(day, opening || 0, saved ? saved.r[5] : 0, saved ? saved.r[6] : 0);
  let floor = 0, floorN = 0; try { const m = oweSummary_().money; floor = m.total; floorN = m.people; } catch (e) {}
  return { staff: staff, day: day, opening: opening, openingFrom: saved ? 'saved' : prev ? prev.day : '', calc: c, floor: floor, floorN: floorN,
    saved: saved ? { actual: Number(saved.r[8]) || 0, diff: Number(saved.r[9]) || 0, result: String(saved.r[10] || ''), note: String(saved.r[11] || ''), by: String(saved.r[12] || '') } : null,
    history: rows.slice(-7).reverse().map(x => ({ day: x.day, expected: Number(x.r[7]) || 0, actual: Number(x.r[8]) || 0, diff: Number(x.r[9]) || 0, result: String(x.r[10] || '') })) };
}
function staffReconSave_(b) {
  const staff = staffAuth_(b.pin);
  const day = String(b.day || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('ວັນທີບໍ່ຖືກ');
  const actual = Number(String(b.actual).replace(/[^0-9.-]/g, ''));
  if (!isFinite(actual) || String(b.actual).trim() === '') throw new Error('ກະລຸນາໃສ່ຍອດຈິງໃນ BCEL');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = reconSheet_(), rows = reconRows_();
    const saved = rows.find(x => x.day === day);
    const prev = rows.filter(x => x.day < day).sort((a, c) => a.day < c.day ? -1 : 1).pop();
    let opening = b.opening !== undefined && b.opening !== '' && b.opening !== null ? Number(String(b.opening).replace(/[^0-9.-]/g, '')) : (saved ? Number(saved.r[1]) : prev ? Number(prev.r[8]) : NaN);
    if (!isFinite(opening)) throw new Error('ມື້ທຳອິດ: ກະລຸນາໃສ່ຍອດເປີດ (ຍອດໃນ BCEL ຕອນເຊົ້າ)');
    const c = reconCalc_(day, opening, b.ownerIn, b.ownerOut);
    const diff = actual - c.expected, ok = Math.abs(diff) < 1;
    const result = ok ? '✅ ຕົງ' : (diff > 0 ? '⚠️ ເງິນໃນ BCEL ຫຼາຍກວ່າ ' : '❌ ເງິນໃນ BCEL ໜ້ອຍກວ່າ ') + (ok ? '' : kipTxt_(Math.abs(diff)) + ' ກີບ');
    const list = c.items.ins.map(x => '+' + x.id + ' ' + kipTxt_(x.amount)).concat(c.items.outs.map(x => '−' + x.id + ' ' + kipTxt_(x.amount))).join(' · ');
    const when = Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm');
    const vals = [[day, opening, c.inSave, c.inBill, c.out, c.ownerIn, c.ownerOut, c.expected, actual, diff, result, String(b.note || ''), staff, when, list]];
    if (saved) sh.getRange(saved.row, 1, 1, RECON.HEAD.length).setValues(vals);
    else { sh.appendRow(vals[0]); }
    const row = saved ? saved.row : sh.getLastRow();
    sh.getRange(row, 1).setNumberFormat('@');
    sh.getRange(row, 11).setBackground(ok ? '#caecc8' : '#f9bebe');
    // ຍອດຕົງ (ບັນຊີແຍກ ບໍ່ມີເງິນອື່ນປົນ) → ລາຍການທີ່ລະບົບຢືນຢັນອັດຕະໂນມັດຂອງມື້ນີ້ ຖືວ່າກວດ BCEL ແລ້ວ
    let marked = 0;
    if (ok) c.items.ins.filter(x => x.auto).forEach(x => {
      try {
        const bill = String(x.id).indexOf('LPS') === 0, s2 = bill ? orders_() : saveSheet_(), C2 = bill ? COL : SCOL, l2 = s2.getLastRow();
        const i2 = s2.getRange(2, 1, l2 - 1, 1).getValues().map(r => String(r[0])).indexOf(String(x.id));
        if (i2 < 0) return;
        const nc = s2.getRange(i2 + 2, C2['ໝາຍເຫດແອັດມິນ']);
        if (autoPending_(nc.getValue())) { nc.setValue(nc.getValue() + ' · ' + AUTO.OK + ' (ປິດບັນຊີ ' + day + ' ຍອດຕົງ · ' + staff + ')'); bcelTick_(s2, i2 + 2, true); marked++; }
      } catch (e) {}
    });
    if (!ok) mailAdmin_('❌ ປິດບັນຊີ ' + day + ' ບໍ່ຕົງ', result + '\nຍອດທີ່ຄວນເປັນ ' + kipTxt_(c.expected) + ' · ຍອດຈິງ ' + kipTxt_(actual) + '\nລາຍການ: ' + list);
    return { staff: staff, day: day, expected: c.expected, actual: actual, diff: diff, ok: ok, result: result, marked: marked };
  } finally { lock.releaseLock(); }
}
// ແຄັບໜ້າຈໍ BCEL → ອ່ານຕົວເລກເງິນ ໃຫ້ພະນັກງານເລືອກ (ບໍ່ເດົາເອງ)
function staffReconOcr_(b) {
  staffAuth_(b.pin);
  const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(b.image || ''));
  if (!m) throw new Error('ກະລຸນາເລືອກຮູບ');
  const text = slipOcr_(Utilities.newBlob(Utilities.base64Decode(m[3]), m[1], 'bcel.jpg'));
  if (!text) throw new Error('ອ່ານຮູບບໍ່ໄດ້ ກະລຸນາພິມຍອດເອງ');
  const seen = {}, nums = [];
  (text.match(/\d{1,3}(?:[,.]\d{3})+(?:[.,]\d{2})?|\d{5,}/g) || []).forEach(s => {
    const v = Number(s.replace(/[.,]\d{2}$/, '').replace(/[^0-9]/g, ''));
    if (v >= 1000 && v < 1e12 && !seen[v] && !/^20\d{6,}$/.test(String(v))) { seen[v] = 1; nums.push(v); }
  });
  nums.sort((a, c) => c - a);
  return { nums: nums.slice(0, 8) };
}

// =====================================================================
// ---------- 🔔 ບິນຊື້ຄຳໃຫຍ່ → ເຕືອນຕັດລາຄາທີ່ສາຂາໃຫຍ່ (Toby 1/1/2027) ----------
// ເມື່ອບິນ LPS ນ້ຳໜັກ ≥ BIG.GRAMS (1 ສະຫຼຶງ) ຖືກຢືນຢັນເງິນ (ໜ້າພະນັກງານ / ອັດຕະໂນມັດ / ເງິນສົດ / ບໍ່ມີສະລິບ) → ອີເມວ + WhatsApp
// ປ່ຽນສະຖານະໃນຊີດເອງ ລະບົບສົ່ງອີເມວບໍ່ໄດ້ (onEdit ບໍ່ມີສິດ) ແຕ່ອີເມວຕອນລູກຄ້າແນບສະລິບ ມີແຖວ 🔔 ແລ້ວ
// =====================================================================
const BIG = { GRAMS: 3.75 };
function bigBill_(sh, row) {
  try {
    const r = sh.getRange(row, 1, 1, HEAD.length).getValues()[0], g = h => r[COL[h] - 1];
    const gr = Number(g('ນ້ຳໜັກ (g)')) || 0;
    if (gr < BIG.GRAMS) return;
    const msg = '🔔 ບິນໃຫຍ່ ຢືນຢັນເງິນແລ້ວ: ' + g('ເລກບິນ') + '\n' + g('ລາຍການ') + ' × ' + g('ຈຳນວນ') + ' = ' + gr + ' g · ' + kipTxt_(g('ຍອດໂອນ (ກີບ)')) + ' ກີບ\n' +
      'ລູກຄ້າ: ' + g('ຊື່ລູກຄ້າ') + '\n\n👉 ຖ້າບໍ່ມີຄຳໃນສະຕັອກພໍ: ຕັດລາຄາທີ່ສາຂາໃຫຍ່ມື້ນີ້ · ໂອນເງິນຈາກບັນຊີອອມຄຳ → ໃສ່ໃນ "ເງິນອອກອື່ນ" ຕອນປິດບັນຊີ ພ້ອມໝາຍເຫດ "ຕັດລາຄາ ' + g('ເລກບິນ') + '"';
    mailAdmin_('🔔 ບິນໃຫຍ່ ' + gr + ' g · ຕັດລາຄາ · ' + g('ເລກບິນ'), msg);
    whatsapp_('🔔 ບິນໃຫຍ່ ' + gr + ' g ຢືນຢັນເງິນແລ້ວ: ' + g('ເລກບິນ') + ' · ຕັດລາຄາທີ່ສາຂາໃຫຍ່');
  } catch (e) {}
}
