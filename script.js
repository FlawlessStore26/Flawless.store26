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
  "VIP10": 0.10       // ลด 10%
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
    msg.textContent = `✓ ใช้โค้ด ${input} สำเร็จ! ลดค่าสติกเกอร์ ${currentDiscountRate * 100}%`;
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
  document.getElementById('mockupBox').className = 'sticker-mockup ' + shapeClass;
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

const notesEl = document.getElementById('orderNotes');
if (notesEl) notesEl.addEventListener('input', updateLineLink);

calculatePrice();

// === AI UPSCALE MODULE ===
let upSourceImg = null;
let upScale = 2;
let upResultDataUrl = '';

function switchTab(tab) {
  const mainEl = document.querySelector('main.container');
  const upEl = document.getElementById('upscaleSection');
  const btnOrder = document.getElementById('navOrderBtn');
  const btnUp = document.getElementById('navUpscaleBtn');

  if (tab === 'upscale') {
    mainEl.style.display = 'none';
    upEl.style.display = 'block';
    btnOrder.classList.remove('active');
    btnUp.classList.add('active');
  } else {
    mainEl.style.display = 'block';
    upEl.style.display = 'none';
    btnOrder.classList.add('active');
    btnUp.classList.remove('active');
  }
}

function setUpscaleFactor(btn, factor) {
  document.querySelectorAll('#scaleGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  upScale = factor;
}

function triggerUpscaleFile() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.onchange = function(e) {
    const file = e.target.files[0];
    if (!file) return;
    document.getElementById('upFileName').textContent = 'ไฟล์ที่เลือก: ' + file.name;
    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = new Image();
      img.onload = function() {
        upSourceImg = img;
        document.getElementById('origDim').textContent = img.width + ' x ' + img.height + ' px';
        document.getElementById('upPreviewImg').src = ev.target.result;
        document.getElementById('upPreviewImg').style.display = 'block';
        document.getElementById('upPlaceholder').style.display = 'none';
        processUpscale();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };
  inp.click();
}

function processUpscale() {
  if (!upSourceImg) {
    alert('กรุณาเลือกรูปภาพก่อนครับ');
    return;
  }

  const btn = document.querySelector('#upscaleSection .btn-primary');
  const oldText = btn ? btn.textContent : '';
  if (btn) btn.textContent = 'กำลังขยายภาพให้คมชัด... ⏳';

  setTimeout(() => {
    try {
      const canvas = document.createElement('canvas');
      const w = upSourceImg.width * upScale;
      const h = upSourceImg.height * upScale;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(upSourceImg, 0, 0, w, h);

      // Unsharp Mask รีดขอบภาพให้คมขึ้น
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const copy = new Uint8ClampedArray(data);
      const strength = 0.65;

      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          for (let c = 0; c < 3; c++) {
            const center = copy[i + c];
            const neighbors = (
              copy[((y - 1) * w + x) * 4 + c] +
              copy[((y + 1) * w + x) * 4 + c] +
              copy[(y * w + (x - 1)) * 4 + c] +
              copy[(y * w + (x + 1)) * 4 + c]
            ) / 4;
            const diff = center - neighbors;
            data[i + c] = Math.min(255, Math.max(0, center + diff * strength));
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);

      upResultDataUrl = canvas.toDataURL('image/png');
      document.getElementById('upPreviewImg').src = upResultDataUrl;
      document.getElementById('upPreviewImg').style.display = 'block';
      document.getElementById('upPlaceholder').style.display = 'none';
      document.getElementById('newDim').textContent = w + ' x ' + h + ' px (' + upScale + 'x)';
      document.getElementById('downloadUpBtn').style.display = 'block';
      document.getElementById('useForStickerBtn').style.display = 'block';
    } catch (err) {
      alert('ไฟล์ภาพมีขนาดใหญ่เกินไป ลองเลือกขยาย 2x แทนครับ');
    }
    if (btn) btn.textContent = oldText;
  }, 50);
}

function downloadUpscaled() {
  if (!upResultDataUrl) return;
  const a = document.createElement('a');
  a.href = upResultDataUrl;
  a.download = 'flawless-upscaled-' + upScale + 'x.png';
  a.click();
}

function useUpscaledForSticker() {
  if (!upResultDataUrl) return;
  const img = document.getElementById('previewImg');
  img.src = upResultDataUrl;
  img.style.display = 'block';
  document.getElementById('placeholderText').style.display = 'none';
  document.getElementById('fileNameDisplay').textContent = 'ใช้ภาพที่ Upscale ' + upScale + 'x แล้ว';
  switchTab('order');
}
