let dcMaterialName = 'สีมาตรฐาน (ORACAL/ฟู่ซุ่น)';
let dcMaterialType = 'standard';
let dcLayerName = 'ตัดสีเดียว (1 สี)';
let dcLayerExtra = 0;
let dcSizeCode = 'M';
let dcSizeLabel = 'M (10 – 13 ซม.)';
let dcQty = 1;
let dcDiscountRate = 0;
let dcAppliedCode = "";

const SIZE_PRICES = {
  'S':   { standard: 40,  reflective: 50,  hologram: 50 },
  'M':   { standard: 50,  reflective: 60,  hologram: 60 },
  'L':   { standard: 70,  reflective: 80,  hologram: 80 },
  'XL':  { standard: 90,  reflective: 120, hologram: 120 },
  'XXL': { standard: 150, reflective: 180, hologram: 200 }
};

const DC_VALID_CODES = {
  "FLAWLESS10": 0.10,
  "SHXTZ10": 0.10
};

function applyDcPromo() {
  const inputEl = document.getElementById('dcPromoInput');
  const msgEl = document.getElementById('dcPromoMsg');
  const code = inputEl.value.trim().toUpperCase();

  if (DC_VALID_CODES[code]) {
    dcDiscountRate = DC_VALID_CODES[code];
    dcAppliedCode = code;
    msgEl.style.color = "#4ade80";
    msgEl.textContent = code === "SHXTZ10"
      ? "✓ ใช้โค้ด SHXTZ10 สำเร็จ! ลด 10% (จำกัด 50 สิทธิ์แรก)"
      : "✓ ใช้โค้ด " + code + " สำเร็จ! ลด 10%";
  } else {
    dcDiscountRate = 0;
    dcAppliedCode = "";
    msgEl.style.color = "#f87171";
    msgEl.textContent = "✕ ไม่พบโค้ดส่วนลดนี้ หรือโค้ดหมดอายุ";
  }
  calculateDcPrice();
}

function selectDcMaterial(btn, name, type) {
  document.querySelectorAll('#dcMaterialGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  dcMaterialName = name;
  dcMaterialType = type;
  calculateDcPrice();
}

function selectDcLayer(btn, name, extra) {
  document.querySelectorAll('#dcLayerGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  dcLayerName = name;
  dcLayerExtra = extra;
  calculateDcPrice();
}

function selectDcSize(btn, code, label) {
  document.querySelectorAll('#dcSizeGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  dcSizeCode = code;
  dcSizeLabel = label;
  calculateDcPrice();
}

function setDcQty(btn, qty) {
  btn.parentElement.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  dcQty = qty;
  document.getElementById('customDcQtyBox').style.display = 'none';
  calculateDcPrice();
}

function openCustomDcQty(btn) {
  btn.parentElement.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('customDcQtyBox').style.display = 'flex';
  document.getElementById('customDcQtyInput').focus();
  updateCustomDcQty();
}

function updateCustomDcQty() {
  const val = parseInt(document.getElementById('customDcQtyInput').value);
  dcQty = (isNaN(val) || val < 1) ? 1 : val;
  calculateDcPrice();
}

function calculateDcPrice() {
  const basePrice = SIZE_PRICES[dcSizeCode][dcMaterialType] || 50;
  let unitPrice = basePrice + dcLayerExtra;
  if (dcQty >= 10) unitPrice = Math.floor(unitPrice * 0.9);

  const subtotal = unitPrice * dcQty;
  const discountAmount = Math.floor(subtotal * dcDiscountRate);
  const afterDiscount = subtotal - discountAmount;
  const shipping = afterDiscount >= 500 ? 0 : 50;
  const finalTotal = afterDiscount + shipping;

  document.getElementById('dcSizeDisplay').textContent = dcSizeLabel;
  document.getElementById('dcQtyDisplay').textContent = dcQty + ' ดวง';
  document.getElementById('sumDcMat').textContent = dcMaterialName;
  document.getElementById('sumDcLayer').textContent = dcLayerName;
  document.getElementById('sumDcSpec').textContent = dcSizeLabel + ' · ' + dcQty + ' ดวง';
  document.getElementById('sumDcUnitPrice').textContent = '฿' + unitPrice + ' / ดวง';
  document.getElementById('sumDcShipping').textContent = shipping === 0 ? 'ส่งฟรี! (฿0)' : '+ ฿' + shipping;
  document.getElementById('dcTotalPrice').textContent = '฿' + finalTotal.toLocaleString();

  updateDcLineLink(unitPrice, finalTotal);
}

function updateDcLineLink(unitPrice, finalTotal) {
  const btn = document.getElementById('dcLineOrderBtn');
  const notes = document.getElementById('dcOrderNotes').value || '-';
  const lineId = '@686bbdxs';
  const promoLine = dcAppliedCode ? '• โค้ดส่วนลด: ' + dcAppliedCode + ' (ลด 10%)\n' : '';

  const msg = 'สวัสดีครับ สนใจสั่งผลิตสติกเกอร์ดวง / งานตัดประกอบ\n' +
              '• เกรด: ' + dcMaterialName + '\n' +
              '• รูปแบบ: ' + dcLayerName + '\n' +
              '• ขนาด: ' + dcSizeLabel + '\n' +
              '• จำนวน: ' + dcQty + ' ดวง (฿' + unitPrice + '/ดวง)\n' +
              promoLine +
              '• หมายเหตุ: ' + notes + '\n' +
              '• ยอดประเมิน: ฿' + finalTotal.toLocaleString();

  const text = encodeURIComponent(msg);
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  if (isMobile) {
        btn.href = 'https://' + 'line.me/R/oaMessage/' + lineId + '/?' + text;
    btn.onclick = null;
  } else {
        btn.href = 'https://' + 'line.me/R/ti/p/' + lineId;
    btn.onclick = function() {
      navigator.clipboard.writeText(msg);
      alert('คัดลอกรายละเอียดออเดอร์เรียบร้อยแล้ว! กดวาง (Ctrl+V) ในแชท LINE ได้เลยครับ');
    };
  }
}
function makeDcSig(str) {
  let hash = 5381;
  const secret = str + "_FLAWLESS_DC_2026";
  for (let i = 0; i < secret.length; i++) {
    hash = ((hash << 5) + hash) + secret.charCodeAt(i);
  }
  return Math.abs(hash).toString(36).toUpperCase();
}

function calculateDcPrice() {
  const basePrice = SIZE_PRICES[dcSizeCode][dcMaterialType] || 50;
  let unitPrice = basePrice + dcLayerExtra;
  if (dcQty >= 10) unitPrice = Math.floor(unitPrice * 0.9);

  const subtotal = unitPrice * dcQty;
  const discountAmount = Math.floor(subtotal * dcDiscountRate);
  const afterDiscount = subtotal - discountAmount;
  const shipping = afterDiscount >= 500 ? 0 : 50;
  const finalTotal = afterDiscount + shipping;

  document.getElementById('dcSizeDisplay').textContent = dcSizeLabel;
  document.getElementById('dcQtyDisplay').textContent = dcQty + ' ดวง';
  document.getElementById('sumDcMat').textContent = dcMaterialName;
  document.getElementById('sumDcLayer').textContent = dcLayerName;
  document.getElementById('sumDcSpec').textContent = dcSizeLabel + ' · ' + dcQty + ' ดวง';
  document.getElementById('sumDcUnitPrice').textContent = '฿' + unitPrice + ' / ดวง';
  document.getElementById('sumDcShipping').textContent = shipping === 0 ? 'ส่งฟรี! (฿0)' : '+ ฿' + shipping;
  document.getElementById('dcTotalPrice').textContent = '฿' + finalTotal.toLocaleString();

  updateDcLineLink(unitPrice, discountAmount, shipping, finalTotal);
}

function updateDcLineLink(unitPrice, discountAmount, shipping, finalTotal) {
  const btn = document.getElementById('dcLineOrderBtn');
  const notes = document.getElementById('dcOrderNotes').value || '-';
  const lineId = '@686bbdxs';
  const promoLine = dcAppliedCode ? '• โค้ดส่วนลด: ' + dcAppliedCode + ' (ลด 10%)\n' : '';

  const mMap = { 'standard': 1, 'reflective': 2, 'hologram': 3 };
  const lMap = { 0: (dcLayerName.indexOf('2') !== -1 ? 2 : 1), 10: 3, 20: 4 };
  const payload = [
    mMap[dcMaterialType] || 1,
    lMap[dcLayerExtra] || 1,
    dcSizeCode,
    dcQty,
    unitPrice,
    dcAppliedCode || '0',
    discountAmount,
    shipping,
    finalTotal
  ].join('-');

  const sig = makeDcSig(payload);
  const verifyUrl = window.location.origin + window.location.pathname + '?b=' + payload + '-' + sig;

  const msg = 'สวัสดีครับ สนใจสั่งผลิตสติกเกอร์ดวง / งานตัดประกอบ\n' +
              '• เกรด: ' + dcMaterialName + '\n' +
              '• รูปแบบ: ' + dcLayerName + '\n' +
              '• ขนาด: ' + dcSizeLabel + '\n' +
              '• จำนวน: ' + dcQty + ' ดวง (฿' + unitPrice + '/ดวง)\n' +
              promoLine +
              '• หมายเหตุ: ' + notes + '\n' +
              '• ยอดประเมิน: ฿' + finalTotal.toLocaleString() + '\n' +
              '🔎 เช็กบิลจริง: ' + verifyUrl;

  const text = encodeURIComponent(msg);
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  if (isMobile) {
    btn.href = 'https://' + 'line.me/R/oaMessage/' + lineId + '/?' + text;
    btn.onclick = null;
  } else {
    btn.href = 'https://' + 'line.me/R/ti/p/' + lineId;
    btn.onclick = function() {
      navigator.clipboard.writeText(msg);
      alert('คัดลอกรายละเอียดออเดอร์เรียบร้อยแล้ว! กดวาง (Ctrl+V) ในแชท LINE ได้เลยครับ');
    };
  }
}

function toggleThemeDiecut() {
  document.body.classList.toggle('dark-theme');
  document.body.classList.toggle('dark-mode');
  const btn = document.getElementById('themeToggleBtn');
  btn.textContent = document.body.classList.contains('dark-theme') ? '☀️ โหมดสว่าง' : '🌙 โหมดมืด';
}

function downloadDcQuotation() {
  const notes = document.getElementById('dcOrderNotes').value || '-';
  const unitPriceText = document.getElementById('sumDcUnitPrice').textContent;
  const shippingText = document.getElementById('sumDcShipping').textContent;
  const totalText = document.getElementById('dcTotalPrice').textContent;
  const promoText = dcAppliedCode ? ' (โค้ด ' + dcAppliedCode + ')' : '';
  const today = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
  const docNo = 'QT-' + Math.floor(100000 + Math.random() * 900000);

  const printWin = window.open('', '_blank', 'width=800,height=900');
  printWin.document.write('<!doctype html><html lang="th"><head><meta charset="utf-8"><title>ใบเสนอราคา ' + docNo + '</title>');
  printWin.document.write('<style>body{font-family:sans-serif;color:#18181b;padding:40px;line-height:1.6}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{padding:12px;border-bottom:1px solid #e4e4e7;text-align:left}.r{text-align:right}</style></head><body>');
  printWin.document.write('<h2>Flawless.Store — ใบเสนอราคา (' + docNo + ')</h2><p>วันที่: ' + today + ' | LINE: @686bbdxs</p>');
  printWin.document.write('<table><thead><tr><th>รายการ</th><th class="r">ขนาด</th><th class="r">จำนวน</th><th class="r">ราคา/ดวง</th></tr></thead>');
  printWin.document.write('<tbody><tr><td>สติกเกอร์ดวง/ตัดประกอบ (' + dcMaterialName + ' / ' + dcLayerName + ')<br>หมายเหตุ: ' + notes + promoText + '</td><td class="r">' + dcSizeLabel + '</td><td class="r">' + dcQty + ' ดวง</td><td class="r">' + unitPriceText + '</td></tr></tbody></table>');
  printWin.document.write('<h3 class="r">ค่าส่ง: ' + shippingText + ' | ยอดรวมสุทธิ: ' + totalText + '</h3>');
  printWin.document.write('</body></html>');
  printWin.document.close();
  setTimeout(function() { printWin.print(); }, 300);
}

function checkDcReceiptParam() {
  const params = new URLSearchParams(window.location.search);
  const billParam = params.get('b');
  if (!billParam) return;

  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;';

  try {
    const parts = billParam.split('-');
    if (parts.length !== 10) throw new Error('Invalid format');

    const sig = parts.pop();
    const rawPayload = parts.join('-');
    if (sig !== makeDcSig(rawPayload)) throw new Error('Signature mismatch');

    const [mCode, lCode, sizeCode, qtyStr, unitStr, code, discountStr, shippingStr, totalStr] = parts;
    const mRev = { '1': 'สีมาตรฐาน (ORACAL/ฟู่ซุ่น)', '2': 'สะท้อนแสง (3M / เกรดพรีเมียม)', '3': 'โฮโลแกรม / โครเมียม' };
    const lRev = { '1': 'ตัดสีเดียว (1 สี)', '2': 'ตัดประกอบซ้อน 2 สี', '3': 'ตัดประกอบซ้อน 3 สี', '4': 'ตัดประกอบซ้อน 4 สีขึ้นไป' };
    const sRev = { 'S': 'S (8 – 10 ซม.)', 'M': 'M (10 – 13 ซม.)', 'L': 'L (13 – 16 ซม.)', 'XL': 'XL (16 – 20 ซม.)', 'XXL': 'XXL (20 – 30 ซม.)' };

    modal.innerHTML = `<div style="background:#18181b;border:2px solid #4ade80;border-radius:16px;max-width:440px;width:100%;padding:24px;color:#fafafa;font-family:sans-serif;">
      <div style="color:#4ade80;font-weight:700;font-size:18px;margin-bottom:4px;">✓ บิลของแท้จากระบบ Flawless.Store</div>
      <div style="font-size:12px;color:#a1a1aa;margin-bottom:16px;">งานตัดประกอบ · ข้อมูลถูกต้อง 100% ไม่มีการแก้ไข</div>
      <div style="font-size:13px;line-height:1.8;border-top:1px solid #27272a;border-bottom:1px solid #27272a;padding:12px 0;">
        <div><strong>เกรดสติกเกอร์:</strong> ${mRev[mCode] || mCode}</div>
        <div><strong>รูปแบบงาน:</strong> ${lRev[lCode] || lCode}</div>
        <div><strong>ขนาด:</strong> ${sRev[sizeCode] || sizeCode}</div>
        <div><strong>จำนวน:</strong> ${Number(qtyStr).toLocaleString()} ดวง (฿${unitStr}/ดวง)</div>
        <div><strong>โค้ดส่วนลด (${code === '0' ? 'ไม่ได้ใช้' : code}):</strong> <span style="color:#4ade80;">-฿${discountStr}</span></div>
        <div><strong>ค่าจัดส่ง:</strong> ฿${shippingStr}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:14px;">
        <span style="font-size:15px;font-weight:600;">ยอดประเมินสุทธิ:</span>
        <span style="font-size:24px;font-weight:700;color:#4ade80;">฿${Number(totalStr).toLocaleString()}</span>
      </div>
      <button onclick="this.parentElement.parentElement.remove()" style="margin-top:14px;width:100%;padding:12px;border-radius:10px;border:none;background:#ffffff;color:#09090b;font-weight:700;cursor:pointer;">ปิดหน้าต่างตรวจสอบ</button>
    </div>`;
  } catch (e) {
    modal.innerHTML = `<div style="background:#18181b;border:2px solid #f87171;border-radius:16px;max-width:400px;width:100%;padding:24px;color:#fafafa;text-align:center;font-family:sans-serif;">
      <div style="color:#f87171;font-weight:700;font-size:18px;margin-bottom:8px;">⚠️ คำเตือน: ลิงก์บิลถูกแก้ไข!</div>
      <div style="font-size:13px;color:#a1a1aa;margin-bottom:18px;">รหัสตรวจสอบไม่ตรงกับระบบ อาจมีการแก้ไขยอดเงิน สเปกงาน หรือโค้ดส่วนลดในข้อความ</div>
      <button onclick="this.parentElement.parentElement.remove()" style="width:100%;padding:12px;border-radius:10px;border:none;background:#f87171;color:#ffffff;font-weight:700;cursor:pointer;">รับทราบ</button>
    </div>`;
  }
  document.body.appendChild(modal);
}

window.addEventListener('DOMContentLoaded', () => {
  calculateDcPrice();
  checkDcReceiptParam();
});

