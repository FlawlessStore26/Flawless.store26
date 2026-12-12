let dcMaterialName = 'สติกเกอร์สีมาตรฐาน (ORACAL/ฟู่ซุ่น)';
let dcMaterialType = 'standard';
let dcLayerName = 'ตัดสีเดียว (1 สี)';
let dcLayerExtra = 0;
let dcSizeCode = 'M';
let dcSizeLabel = 'M (10 – 13 ซม.)';
let dcQty = 1;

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
let dcDiscountRate = 0;
let dcAppliedCode = "";

function applyDcPromo() {
  const inputEl = document.getElementById('dcPromoInput');
  const msgEl = document.getElementById('dcPromoMsg');
  if (!inputEl || !msgEl) return;

  const code = inputEl.value.trim().toUpperCase();
  if (DC_VALID_CODES[code]) {
    dcDiscountRate = DC_VALID_CODES[code];
    dcAppliedCode = code;
    msgEl.style.color = "#4ade80";
    msgEl.textContent = code === "SHXTZ10" 
      ? "✓ ใช้โค้ด " + code + " สำเร็จ! ลด 10% (จำกัด 50 สิทธิ์แรกเท่านั้น)" 
      : "✓ ใช้โค้ด " + code + " สำเร็จ! ลด " + (dcDiscountRate * 100) + "%";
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
  const box = document.getElementById('customDcQtyBox');
  if (box) box.style.display = 'none';
  calculateDcPrice();
}

function openCustomDcQty(btn) {
  btn.parentElement.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const box = document.getElementById('customDcQtyBox');
  if (box) {
    box.style.display = 'flex';
    document.getElementById('customDcQtyInput').focus();
  }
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

  if (dcQty >= 10) {
    unitPrice = Math.floor(unitPrice * 0.9);
  }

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
  if (!btn) return;
  const notes = document.getElementById('dcOrderNotes').value || '-';
  const lineId = '@686bbdxs';
  const promoLine = dcAppliedCode ? '• โค้ดส่วนลด: ' + dcAppliedCode + ' (ลด ' + (dcDiscountRate * 100) + '%)\n' : '';

  const msg = 'สวัสดีครับ สนใจสั่งผลิตสติกเกอร์ดวง / งานตัดประกอบ\n' +
              '• เกรดสติกเกอร์: ' + dcMaterialName + '\n' +
              '• รูปแบบงาน: ' + dcLayerName + '\n' +
              '• ขนาด: ' + dcSizeLabel + '\n' +
              '• จำนวน: ' + dcQty + ' ดวง (ราคา ฿' + unitPrice + '/ดวง)\n' +
              promoLine +
              '• รายละเอียดสี/หมายเหตุ: ' + notes + '\n' +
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

function toggleThemeDiecut() {
  document.body.classList.toggle('dark-theme');
  document.body.classList.toggle('dark-mode');
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = document.body.classList.contains('dark-theme') ? '☀️ โหมดสว่าง' : '🌙 โหมดมืด';
  }
}

function downloadDcQuotation() {
  const notes = document.getElementById('dcOrderNotes').value || '-';
  const unitPriceText = document.getElementById('sumDcUnitPrice').textContent;
  const shippingText = document.getElementById('sumDcShipping').textContent;
  const totalText = document.getElementById('dcTotalPrice').textContent;
  const promoText = dcAppliedCode ? ' (ใช้โค้ด ' + dcAppliedCode + ' ลด ' + (dcDiscountRate * 100) + '%)' : '';

  const today = new Date();
  const dateStr = today.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
  const docNo = 'QT-' + today.getFullYear().toString().slice(-2) +
                String(today.getMonth() + 1).padStart(2, '0') +
                String(today.getDate()).padStart(2, '0') + '-' +
                Math.floor(100 + Math.random() * 900);

  const printWin = window.open('', '_blank', 'width=800,height=900');
  printWin.document.write(
    '<!doctype html><html lang="th"><head><meta charset="utf-8"><title>ใบเสนอราคา - ' + docNo + '</title>' +
    '<style>' +
    'body { font-family: sans-serif; color: #18181b; padding: 40px; line-height: 1.6; }' +
    '.header { display: flex; justify-content: space-between; border-bottom: 2px solid #18181b; padding-bottom: 20px; margin-bottom: 25px; }' +
    '.shop-name { font-size: 24px; font-weight: 700; margin: 0; }' +
    '.shop-info { font-size: 13px; color: #52525b; margin-top: 4px; }' +
    '.doc-title { text-align: right; }' +
    '.doc-title h2 { margin: 0; font-size: 22px; }' +
    '.doc-meta { font-size: 13px; color: #52525b; margin-top: 4px; }' +
    'table { width: 100%; border-collapse: collapse; margin: 25px 0; }' +
    'th { background-color: #f4f4f5; text-align: left; padding: 12px; border-bottom: 2px solid #e4e4e7; font-size: 14px; }' +
    'td { padding: 14px 12px; border-bottom: 1px solid #e4e4e7; font-size: 14px; vertical-align: top; }' +
    '.text-right { text-align: right; }' +
    '.summary-box { width: 320px; margin-left: auto; margin-top: 20px; }' +
    '.summary-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }' +
    '.total-row { display: flex; justify-content: space-between; padding: 12px 0; border-top: 2px solid #18181b; font-size: 18px; font-weight: 700; margin-top: 8px; }' +
    '.footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #e4e4e7; font-size: 12px; color: #71717a; display: flex; justify-content: space-between; }' +
    '</style></head><body>' +
    '<div class="header"><div><h1 class="shop-name">Flawless.Store</h1>' +
    '<div class="shop-info">บริการออกแบบและผลิตสติกเกอร์ครบวงจร<br>LINE Official: @686bbdxs</div></div>' +
    '<div class="doc-title"><h2>ใบเสนอราคา (QUOTATION)</h2>' +
    '<div class="doc-meta">เลขที่เอกสาร: <strong>' + docNo + '</strong><br>วันที่ออกเอกสาร: ' + dateStr + '</div></div></div>' +
    '<table><thead><tr><th style="width: 50%;">รายการสินค้า / รายละเอียดสเปก</th><th class="text-right">ขนาด</th><th class="text-right">จำนวน</th><th class="text-right">ราคา/หน่วย</th></tr></thead>' +
    '<tbody><tr><td><strong>สติกเกอร์ดวง / งานตัดประกอบ</strong><br>• เกรดวัสดุ: ' + dcMaterialName + '<br>• รูปแบบงาน: ' + dcLayerName + '<br>• หมายเหตุ: ' + notes + promoText + '</td>' +
    '<td class="text-right">' + dcSizeLabel + '</td><td class="text-right">' + dcQty.toLocaleString() + ' ดวง</td><td class="text-right">' + unitPriceText + '</td></tr></tbody></table>' +
    '<div class="summary-box"><div class="summary-row"><span>ค่าจัดส่งสินค้า:</span><span>' + shippingText + '</span></div>' +
    '<div class="total-row"><span>ยอดรวมสุทธิ:</span><span>' + totalText + '</span></div></div>' +
    '<div class="footer"><div>* ใบเสนอราคานี้มีอายุ 15 วัน นับจากวันที่ออกเอกสาร<br>* ราคาประเมินเบื้องต้น อาจมีการปรับเปลี่ยนตามความซับซ้อนของไฟล์งานจริง</div>' +
    '<div style="text-align: right;">ลงชื่อ ................................................. ผู้เสนอราคา<br>( Flawless.Store )</div></div>' +
        '<script>window.onload = function() { window.print(); };<\/script></body></html>'


  );
  printWin.document.close();
}

window.addEventListener('DOMContentLoaded', calculateDcPrice);

// === ระบบโค้ดส่วนลดและใบเสนอราคา (วางต่อท้ายล่างสุด) ===
const DC_CODES_FIX = {
  "FLAWLESS10": 0.10,
  "SHXTZ10": 0.10
};

function applyDcPromo() {
  const inputEl = document.getElementById('dcPromoInput');
  const msgEl = document.getElementById('dcPromoMsg');
  if (!inputEl || !msgEl) return;

  const code = inputEl.value.trim().toUpperCase();
  if (DC_CODES_FIX[code]) {
    dcDiscountRate = DC_CODES_FIX[code];
    dcAppliedCode = code;
    msgEl.style.color = "#4ade80";
    msgEl.textContent = code === "SHXTZ10" 
      ? "✓ ใช้โค้ด " + code + " สำเร็จ! ลด 10% (จำกัด 50 สิทธิ์แรกเท่านั้น)" 
      : "✓ ใช้โค้ด " + code + " สำเร็จ! ลด " + (dcDiscountRate * 100) + "%";
  } else {
    dcDiscountRate = 0;
    dcAppliedCode = "";
    msgEl.style.color = "#f87171";
    msgEl.textContent = "✕ ไม่พบโค้ดส่วนลดนี้ หรือโค้ดหมดอายุ";
  }
  if (typeof calculateDcPrice === 'function') {
    calculateDcPrice();
  }
}

