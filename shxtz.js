let dcMaterialName = 'สติกเกอร์สีมาตรฐาน (ORACAL/ฟู่ซุ่น)';
let dcBaseRate = 0.15;
let dcLayerName = 'ตัดสีเดียว (1 สี)';
let dcLayerMultiplier = 1.0;
let dcQty = 10;

function selectDcMaterial(btn, name, rate) {
  document.querySelectorAll('#dcMaterialGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  dcMaterialName = name;
  dcBaseRate = rate;
  calculateDcPrice();
}

function selectDcLayer(btn, name, mult) {
  document.querySelectorAll('#dcLayerGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  dcLayerName = name;
  dcLayerMultiplier = mult;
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
  const w = parseFloat(document.getElementById('dcWidth').value) || 1;
  const h = parseFloat(document.getElementById('dcHeight').value) || 1;
  const area = w * h;

  let unitPrice = Math.max(4, Math.ceil(area * dcBaseRate * dcLayerMultiplier));

  if (dcQty >= 100) {
    unitPrice = Math.max(3, Math.floor(unitPrice * 0.8));
  } else if (dcQty >= 50) {
    unitPrice = Math.max(3, Math.floor(unitPrice * 0.9));
  }

  const subtotal = unitPrice * dcQty;
  const shipping = subtotal >= 500 ? 0 : 50;
  const finalTotal = subtotal + shipping;

  document.getElementById('dcSizeDisplay').textContent = w + ' x ' + h + ' ซม.';
  document.getElementById('dcQtyDisplay').textContent = dcQty + ' ดวง';
  document.getElementById('sumDcMat').textContent = dcMaterialName;
  document.getElementById('sumDcLayer').textContent = dcLayerName;
  document.getElementById('sumDcSpec').textContent = w + ' x ' + h + ' ซม. · ' + dcQty + ' ดวง';
  document.getElementById('sumDcUnitPrice').textContent = '฿' + unitPrice + ' / ดวง';
  document.getElementById('sumDcShipping').textContent = shipping === 0 ? 'ส่งฟรี! (฿0)' : '+ ฿' + shipping;
  document.getElementById('dcTotalPrice').textContent = '฿' + finalTotal.toLocaleString();

  updateDcLineLink(w, h, unitPrice, finalTotal);
}

function updateDcLineLink(w, h, unitPrice, finalTotal) {
  const btn = document.getElementById('dcLineOrderBtn');
  if (!btn) return;
  const notes = document.getElementById('dcOrderNotes').value || '-';
  const lineId = '@686bbdxs';

  const msg = 'สวัสดีครับ สนใจสั่งผลิตสติกเกอร์ดวง / งานตัดประกอบ\n' +
              '• เกรดสติกเกอร์: ' + dcMaterialName + '\n' +
              '• รูปแบบงาน: ' + dcLayerName + '\n' +
              '• ขนาด: ' + w + ' x ' + h + ' ซม.\n' +
              '• จำนวน: ' + dcQty + ' ดวง (เฉลี่ย ฿' + unitPrice + '/ดวง)\n' +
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

window.addEventListener('DOMContentLoaded', calculateDcPrice);
