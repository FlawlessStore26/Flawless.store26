let currentShape = 'ไดคัทตามทรง (Die-cut)';
let currentMaterial = 'PP ด้าน/เงา (กันน้ำ 100%)';
let currentRate = 45;
let currentWidth = 5;
let currentHeight = 5;
let isCustomSize = false;
let currentQty = 3;

// === ตั้งค่าโค้ดส่วนลด (เพิ่มชื่อโค้ดอินฟลูฯ ตรงนี้ได้เลย) ===
const VALID_CODES = {
  "FLAWLESS10": 0.10, // ลด 10%
  "INFLU10": 0.10,    // ลด 10%
  "VIP10": 0.10,      // ลด 10%
  "SHXTZ10": 0.10     // ลด 10% (จำกัด 50 สิทธิ์)
};
let currentDiscountRate = 0;
let appliedCodeName = "";

function applyPromoCode() {
  const inputEl = document.getElementById("promoCodeInput");
  const msg = document.getElementById("promoMessage");
  if (!inputEl || !msg) return;

  const input = inputEl.value.trim().toUpperCase();

  if (VALID_CODES[input]) {
    currentDiscountRate = VALID_CODES[input];
    appliedCodeName = input;
    msg.style.color = "#16a34a";
    
    // แสดงข้อความพิเศษสำหรับโค้ด SHXTZ10
    if (input === "SHXTZ10") {
      msg.textContent = `✓ ใช้โค้ด ${input} สำเร็จ! ลดค่าสติกเกอร์ ${currentDiscountRate * 100}% (จำกัด 50 สิทธิ์แรกเท่านั้น)`;
    } else {
      msg.textContent = `✓ ใช้โค้ด ${input} สำเร็จ! ลดค่าสติกเกอร์ ${currentDiscountRate * 100}%`;
    }
  } else {
    currentDiscountRate = 0;
    appliedCodeName = "";
    msg.style.color = "#dc2626";
    msg.textContent = "✕ ไม่พบโค้ดส่วนลดนี้ หรือโค้ดหมดอายุ";
  }

  calculatePrice();
}

function selectShape(btn, shapeClass, shapeName) {
  document.querySelectorAll('#shapeGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentShape = shapeName;
  const box = document.getElementById('mockupBox');
  const hasImg = box.classList.contains('has-image');
  const isDieCut = shapeName.includes('Die-cut') ? ' is-diecut' : '';
  box.className = 'sticker-mockup ' + shapeClass + (hasImg ? ' has-image' : '') + isDieCut;

  document.getElementById('summaryShape').textContent = shapeName;
  updateLineLink();
}

function selectMaterial(btn, matName, rate) {
  document.querySelectorAll('#materialGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentMaterial = matName;
  currentRate = rate;
  calculatePrice();
}

function setSize(btn, size) {
  btn.parentElement.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  isCustomSize = false;
  currentWidth = size;
  currentHeight = size;
  const box = document.getElementById('customSizeBox');
  if (box) box.style.display = 'none';
  calculatePrice();
}

function openCustomSize(btn) {
  btn.parentElement.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  isCustomSize = true;
  const box = document.getElementById('customSizeBox');
  if (box) box.style.display = 'flex';
  updateCustomSize();
}

function updateCustomSize() {
  const w = parseFloat(document.getElementById('customW').value) || 1;
  const h = parseFloat(document.getElementById('customH').value) || 1;
  currentWidth = Math.min(18, Math.max(1, w));
  currentHeight = Math.min(26.5, Math.max(1, h));
  calculatePrice();
}

function showMinWarning(show) {
  const warnEl = document.getElementById('minQtyWarning');
  if (warnEl) warnEl.style.display = show ? 'block' : 'none';
}

function changeQty(delta) {
  if (currentQty + delta < 3) {
    currentQty = 3;
    showMinWarning(true);
  } else {
    currentQty = currentQty + delta;
    showMinWarning(false);
  }
  const inputEl = document.getElementById('customQtyInput');
  if (inputEl) inputEl.value = currentQty;
  calculatePrice();
}

function openCustomQty() {
  const box = document.getElementById('customQtyBox');
  if (box) {
    box.style.display = box.style.display === 'none' ? 'flex' : 'none';
    const inputEl = document.getElementById('customQtyInput');
    if (inputEl && box.style.display === 'flex') {
      inputEl.value = currentQty >= 3 ? currentQty : 3;
      inputEl.focus();
    }
  }
}

function updateCustomQty() {
  const val = parseInt(document.getElementById('customQtyInput').value);
  if (isNaN(val) || val < 3) {
    currentQty = 3;
    showMinWarning(true);
  } else {
    currentQty = val;
    showMinWarning(false);
  }
  calculatePrice();
}

function triggerFile() {
  const fileSelector = document.createElement('input');
  fileSelector.type = 'file';
  fileSelector.accept = 'image/*';
  fileSelector.onchange = function(e) {
    const file = e.target.files[0];
    if (!file) return;
    document.getElementById('fileNameDisplay').textContent = 'ไฟล์ที่เลือก: ' + file.name;
    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = document.getElementById('previewImg');
      img.src = ev.target.result;
      img.style.display = 'block';
      document.getElementById('placeholderText').style.display = 'none';
        
      document.getElementById('mockupBox').classList.add('has-image');
      if (currentShape.includes('Die-cut')) {
        document.getElementById('mockupBox').classList.add('is-diecut');
      }
    };
    reader.readAsDataURL(file);
  };
  fileSelector.click();
}

function getPiecesPerSheet(w, h) {
  if (!isCustomSize && w === h) {
    if (w === 3) return 40;
    if (w === 5) return 15;
    if (w === 7) return 6;
    if (w === 10) return 2;
  }
  const cols1 = Math.floor(18.0 / (w + 0.3));
  const rows1 = Math.floor(26.5 / (h + 0.3));
  const layout1 = cols1 * rows1;

  const cols2 = Math.floor(18.0 / (h + 0.3));
  const rows2 = Math.floor(26.5 / (w + 0.3));
  const layout2 = cols2 * rows2;

  return Math.max(1, Math.max(layout1, layout2));
}

function calculatePrice() {
  const pcsPerSheet = getPiecesPerSheet(currentWidth, currentHeight);
  const totalPcs = pcsPerSheet * currentQty;
  const sizeText = currentWidth + ' x ' + currentHeight + ' ซม.';

  document.getElementById('sizeDisplay').textContent = sizeText;
  document.getElementById('qtyDisplay').textContent = currentQty + ' แผ่น';
  document.getElementById('summaryMat').textContent = currentMaterial;
  document.getElementById('summarySpec').textContent = currentWidth + 'x' + currentHeight + ' ซม. · ' + currentQty + ' แผ่น';

  const piecesEl = document.getElementById('totalPieces');
  if (piecesEl) {
    piecesEl.textContent = totalPcs.toLocaleString() + ' ดวง (' + pcsPerSheet + ' ดวง/แผ่น)';
  }

  let subtotal = currentRate * currentQty;
  let discountAmount = Math.floor(subtotal * currentDiscountRate);
  let shipping = currentQty >= 10 ? 0 : 50;
  let finalTotal = (subtotal - discountAmount) + shipping;

  document.getElementById('discountText').textContent = shipping === 0 ? 'ส่งฟรี! (฿0)' : '+ ฿' + shipping;
  document.getElementById('totalPrice').textContent = '฿' + finalTotal.toLocaleString();
  updateLineLink();
}

function getOrderText() {
  const total = document.getElementById('totalPrice').textContent;
  const notes = document.getElementById('orderNotes').value || '-';
  const totalPcs = (getPiecesPerSheet(currentWidth, currentHeight) * currentQty).toLocaleString();
  const promoLine = appliedCodeName ? `• โค้ดส่วนลด: ${appliedCodeName} (ลด ${currentDiscountRate * 100}%)\n` : '';

  return `สวัสดีครับ สนใจสั่งผลิตสติกเกอร์ Flawless.Store\n` +
         `• รูปทรง: ${currentShape}\n` +
         `• เนื้อวัสดุ: ${currentMaterial}\n` +
         `• ขนาด: ${currentWidth} x ${currentHeight} ซม.\n` +
         `• จำนวน: ${currentQty} แผ่น A4 (ประมาณ ${totalPcs} ดวง)\n` +
         `${promoLine}` +
         `• หมายเหตุ: ${notes}\n` +
         `• ยอดประเมิน: ${total}\n` +
         `(เดี๋ยวส่งไฟล์รูปงานให้ในแชทนี้ครับ)`;
}

function updateLineLink() {
  const btn = document.getElementById('lineOrderBtn');
  if (!btn) return;
  const lineId = '@686bbdxs';
  const text = encodeURIComponent(getOrderText());
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  if (isMobile) {
    btn.href = 'https://' + 'line.me/R/oaMessage/' + lineId + '/?' + text;
    btn.onclick = null;
  } else {
    btn.href = 'https://' + 'line.me/R/ti/p/' + lineId;
    btn.onclick = function() {
      navigator.clipboard.writeText(getOrderText());
      alert('คัดลอกรายละเอียดออเดอร์เรียบร้อยแล้ว! สามารถกดวาง (Ctrl+V) ในแชท LINE บนคอมพิวเตอร์ได้เลยครับ');
    };
  }
}

function copyOrderSummary() { 
  navigator.clipboard.writeText(getOrderText());
  const toast = document.getElementById('toast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}
