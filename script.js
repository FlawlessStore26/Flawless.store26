let currentShape = 'ไดคัทตามทรง (Die-cut)';
let currentMaterial = 'PVC ขาวมัน (กันน้ำ 100%)';
let currentRate = 45;
let currentSize = 5;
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
  currentSize = size;
  calculatePrice();
}

function changeQty(delta) {
  currentQty = Math.max(0, currentQty + delta);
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

function getPiecesPerSheet(size) {
  if (size === 3) return 40;
  if (size === 5) return 15;
  if (size === 7) return 6;
  if (size === 10) return 2;
  return Math.floor(18.0 / (size + 0.3)) * Math.floor(26.5 / (size + 0.3));
}

function calculatePrice() {
  const pcsPerSheet = getPiecesPerSheet(currentSize);
  const totalPcs = pcsPerSheet * currentQty;

  document.getElementById('sizeDisplay').textContent = currentSize + ' x ' + currentSize + ' ซม.';
  document.getElementById('qtyDisplay').textContent = currentQty + ' แผ่น';
  document.getElementById('summaryMat').textContent = currentMaterial;
  document.getElementById('summarySpec').textContent = currentSize + 'x' + currentSize + ' ซม. · ' + currentQty + ' แผ่น';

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
  const totalPcs = (getPiecesPerSheet(currentSize) * currentQty).toLocaleString();

  return `สวัสดีครับ สนใจสั่งผลิตสติกเกอร์ Flawless.Store\n` +
         `• รูปทรง: ${currentShape}\n` +
         `• เนื้อวัสดุ: ${currentMaterial}\n` +
         `• ขนาด: ${currentSize} x ${currentSize} ซม.\n` +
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
