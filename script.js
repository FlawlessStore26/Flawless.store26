let currentShape = 'ไดคัทตามทรง (Die-cut)';
let currentMaterial = 'PVC ขาวมัน (กันน้ำ 100%)';
let currentRate = 45;
let currentWidth = 5;
let currentHeight = 5;
let isCustomSize = false;
let currentQty = 0;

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

function changeQty(delta) {
  currentQty = Math.max(0, currentQty + delta);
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
      inputEl.value = currentQty > 0 ? currentQty : '';
      inputEl.focus();
    }
  }
}

function updateCustomQty() {
  const val = parseInt(document.getElementById('customQtyInput').value);
  currentQty = isNaN(val) ? 0 : Math.max(0, val);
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
  let discount = currentQty >= 50 ? Math.round(subtotal * 0.20) : (currentQty >= 20 ? Math.round(subtotal * 0.10) : 0);
  document.getElementById('discountText').textContent = discount > 0 ? '- ฿' + discount.toLocaleString() : '- ฿0';
  document.getElementById('totalPrice').textContent = '฿' + (subtotal - discount).toLocaleString();
  updateLineLink();
}

function getOrderText() {
  const total = document.getElementById('totalPrice').textContent;
  const notes = document.getElementById('orderNotes').value || '-';
  const totalPcs = (getPiecesPerSheet(currentWidth, currentHeight) * currentQty).toLocaleString();

  return `สวัสดีครับ สนใจสั่งผลิตสติกเกอร์ Flawless.Store\n` +
         `• รูปทรง: ${currentShape}\n` +
         `• เนื้อวัสดุ: ${currentMaterial}\n` +
         `• ขนาด: ${currentWidth} x ${currentHeight} ซม.\n` +
         `• จำนวน: ${currentQty} แผ่น A4 (ประมาณ ${totalPcs} ดวง)\n` +
         `• หมายเหตุ: ${notes}\n` +
         `• ยอดประเมิน: ${total}\n` +
         `(เดี๋ยวส่งไฟล์รูปงานให้ในแชทนี้ครับ)`;
}

function updateLineLink() {
  const btn = document.getElementById('lineOrderBtn');
  if (!btn) return;
  const lineId = '@686bbdxs';
  const text = encodeURIComponent(getOrderText());
  btn.href = 'https://' + 'line.me/R/oaMessage/' + lineId + '/?' + text;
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
