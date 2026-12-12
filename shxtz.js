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

window.addEventListener('DOMContentLoaded', calculateDcPrice);
