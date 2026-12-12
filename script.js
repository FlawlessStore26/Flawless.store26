let currentShape = 'ไดคัทตามทรง (Die-cut)';
let currentMaterial = 'PP ด้าน/เงา (กันน้ำ 100%)';
let currentLamination = 'เคลือบเงา (Gloss)';
let currentRate = 45;
let currentWidth = 5;
let currentHeight = 5;
let isCustomSize = false;
let currentQty = 3;
const IMGBB_API_KEY = 'd983087883a6b3383ae86bad6a205972';
let uploadedImageUrl = '';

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
function selectLamination(btn, lamName) {
  document.querySelectorAll('#laminationGroup .pill-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentLamination = lamName;
  const lamEl = document.getElementById('summaryLam');
  if (lamEl) lamEl.textContent = lamName;
  updateLineLink();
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

let originalUploadedSrc = null;

function renderStickerPreview() {
  if (!originalUploadedSrc) return;
  const img = document.getElementById('previewImg');
  const isDieCut = currentShape.includes('Die-cut');

  if (!isDieCut) {
    img.src = originalUploadedSrc;
    return;
  }

  const tempImg = new Image();
  tempImg.onload = function() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = tempImg.width;
    canvas.height = tempImg.height;
    ctx.drawImage(tempImg, 0, 0);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 240 && data[i + 1] > 240 && data[i + 2] > 240) {
        data[i + 3] = 0;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    img.src = canvas.toDataURL('image/png');
  };
  tempImg.src = originalUploadedSrc;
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
      originalUploadedSrc = ev.target.result;
      const img = document.getElementById('previewImg');
      img.style.display = 'block';
      document.getElementById('placeholderText').style.display = 'none';
      
      document.getElementById('mockupBox').classList.add('has-image');
      if (currentShape.includes('Die-cut')) {
        document.getElementById('mockupBox').classList.add('is-diecut');
      }
      renderStickerPreview();
    };
    reader.readAsDataURL(file);
               uploadedImageUrl = '';
    const statusEl = document.getElementById('fileNameDisplay');
    statusEl.innerHTML = '⏳ กำลังอัปโหลด... <strong id="upPct">0%</strong> (' + file.name + ')<div style="width:100%;max-width:220px;height:6px;background:#3f3f46;border-radius:4px;margin:8px auto 0;overflow:hidden;"><div id="upBar" style="width:0%;height:100%;background:#4ade80;transition:width 0.15s;"></div></div>';

    const rawReader = new FileReader();
    rawReader.onload = function(evt) {
      const base64Data = evt.target.result.split(',')[1];
      const formData = new FormData();
      formData.append('image', base64Data);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', 'https://' + 'api.' + 'imgbb.' + 'com/1/upload?key=' + IMGBB_API_KEY, true);

      xhr.upload.onprogress = function(e) {
        if (e.lengthComputable) {
          const pct = Math.min(99, Math.round((e.loaded / e.total) * 100));
          const pctEl = document.getElementById('upPct');
          const barEl = document.getElementById('upBar');
          if (pctEl) pctEl.textContent = pct + '%';
          if (barEl) barEl.style.width = pct + '%';
        }
      };

      xhr.onload = function() {
        try {
          const data = JSON.parse(xhr.responseText);
          if (data && data.data && data.data.url) {
            uploadedImageUrl = data.data.url;
            statusEl.innerHTML = '<span style="color:#4ade80;">✓ อัปโหลดสำเร็จ 100%:</span> ' + file.name;
            updateLineLink();
          } else {
            const errMsg = (data && data.error && data.error.message) ? data.error.message : 'API ปฏิเสธการอัปโหลด';
            statusEl.textContent = '⚠️ อัปโหลดไม่สำเร็จ: ' + errMsg;
          }
        } catch (err) {
          statusEl.textContent = '⚠️ ข้อมูลตอบกลับผิดพลาด';
        }
      };

      xhr.onerror = function() {
        statusEl.textContent = '⚠️ เชื่อมต่อเซิร์ฟเวอร์ไม่ได้';
      };

      xhr.send(formData);
    };
    rawReader.readAsDataURL(file);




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

function makeFlawlessSig(str) {
  let hash = 5381;
  const secret = str + "_FLAWLESS_VERIFY_2026";
  for (let i = 0; i < secret.length; i++) {
    hash = ((hash << 5) + hash) + secret.charCodeAt(i);
  }
  return Math.abs(hash).toString(36).toUpperCase();
}

function getOrderText() {
  const total = document.getElementById('totalPrice').textContent;
  const notes = document.getElementById('orderNotes').value || '-';
  const totalPcs = (getPiecesPerSheet(currentWidth, currentHeight) * currentQty).toLocaleString();
  const promoLine = appliedCodeName ? `• โค้ดส่วนลด: ${appliedCodeName} (ลด ${currentDiscountRate * 100}%)\n` : '';

  const subtotal = currentRate * currentQty;
  const discountAmt = Math.floor(subtotal * currentDiscountRate);
  const shippingAmt = currentQty >= 10 ? 0 : 50;
  const finalAmt = (subtotal - discountAmt) + shippingAmt;

  const sMap = { 'ไดคัทตามทรง (Die-cut)': 1, 'วงกลม (Circle)': 2, 'สี่เหลี่ยม (Square)': 3 };
  const mMap = { 'PP ด้าน/เงา (กันน้ำ 100%)': 1, 'PVC ด้าน/เงา (กันน้ำ)': 2, 'CLEAR ใส (กันน้ำ)': 3, 'กระดาษด้าน/เงา': 4, 'กระดาษคราฟท์': 5, 'โฮโลแกรม': 6, 'ฟอยล์ทอง/เงิน': 7 };
  const lMap = { 'เคลือบเงา (Gloss)': 1, 'เคลือบด้าน (Matte)': 2 };

  const imgCode = uploadedImageUrl ? uploadedImageUrl.replace(/^https?:\/\/[^\/]+\//, '') : '0';
  const payload = [
    sMap[currentShape] || 1,
    mMap[currentMaterial] || 1,
    lMap[currentLamination] || 1,
    `${currentWidth}x${currentHeight}`,
    `${currentQty}_${totalPcs.replace(/,/g, '')}`,
    appliedCodeName || '0',
    discountAmt,
    shippingAmt,
    finalAmt,
    imgCode
  ].join('-');

  const sig = makeFlawlessSig(payload);
  const verifyUrl = window.location.origin + window.location.pathname + '?b=' + payload + '-' + sig;

  return `สวัสดีครับ สนใจสั่งผลิตสติกเกอร์ Flawless.Store\n` +
         `• รูปทรง: ${currentShape}\n` +
         `• เนื้อวัสดุ: ${currentMaterial}\n` +
         `• การเคลือบผิว: ${currentLamination}\n` +
         `• ขนาด: ${currentWidth} x ${currentHeight} ซม.\n` +
         `• จำนวน: ${currentQty} แผ่น A4 (ประมาณ ${totalPcs} ดวง)\n` +
         `${promoLine}` +
         `• หมายเหตุ: ${notes}\n` +
         `• ยอดประเมิน: ${total}\n` +
         (uploadedImageUrl ? `• ลิงก์รูปตัวอย่างงาน: ${uploadedImageUrl}\n` : '') +
         `🔎 เช็กบิลจริง: ${verifyUrl}\n` +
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


function copyOrderSummary()  { 
  navigator.clipboard.writeText(getOrderText());
  const toast = document.getElementById('toast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}
function downloadQuotationPDF() {
  const today = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
  const pcsPerSheet = getPiecesPerSheet(currentWidth, currentHeight);
  const totalPcs = (pcsPerSheet * currentQty).toLocaleString();
  const subtotal = currentRate * currentQty;
  const discountAmount = Math.floor(subtotal * currentDiscountRate);
  const shipping = currentQty >= 10 ? 0 : 50;
  const finalTotal = (subtotal - discountAmount) + shipping;
  const notes = document.getElementById('orderNotes').value || '-';

  const printWin = window.open('', '_blank', 'width=800,height=900');
  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="th">
    <head>
      <meta charset="UTF-8">
      <title>ใบเสนอราคา - Flawless.Store</title>
      <link href="https://googleapis.com" rel="stylesheet">
      <style>
        body { font-family: 'Prompt', sans-serif; color: #111; padding: 40px; max-width: 750px; margin: auto; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111; padding-bottom: 20px; margin-bottom: 25px; }
        .brand { display: flex; align-items: center; gap: 12px; }
        .brand img { width: 45px; height: 45px; border-radius: 8px; object-fit: cover; }
        .brand-name { font-size: 22px; font-weight: 600; }
        .doc-title { text-align: right; }
        .doc-title h2 { margin: 0; font-size: 20px; }
        .doc-title p { margin: 4px 0 0; font-size: 13px; color: #555; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
        th { background: #f4f4f5; text-align: left; padding: 12px; border-bottom: 1px solid #ddd; }
        td { padding: 12px; border-bottom: 1px solid #eee; vertical-align: top; }
        .text-right { text-align: right; }
        .summary { width: 280px; margin-left: auto; margin-top: 20px; font-size: 14px; }
        .summary-row { display: flex; justify-content: space-between; padding: 6px 0; }
        .summary-total { border-top: 2px solid #111; margin-top: 8px; padding-top: 10px; font-size: 18px; font-weight: 600; }
        .footer { margin-top: 50px; padding-top: 15px; border-top: 1px dashed #ccc; font-size: 12px; color: #666; line-height: 1.6; }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">
          <img src="${window.location.origin}/logo.png.png" alt="Logo" onerror="this.style.display='none'">
          <div>
            <div class="brand-name">Flawless.Store</div>
            <div style="font-size: 12px; color: #555;">บริการผลิตสติกเกอร์คุณภาพสูง · LINE: @686bbdxs</div>
          </div>
        </div>
        <div class="doc-title">
          <h2>ใบเสนอราคา (Quotation)</h2>
          <p>วันที่ออกเอกสาร: ${today}</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>รายการสินค้า / รายละเอียดสเปก</th>
            <th class="text-right">ราคา/แผ่น</th>
            <th class="text-right">จำนวน</th>
            <th class="text-right">รวมเงิน</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>สติกเกอร์สั่งผลิตตามแบบ (${currentShape})</strong><br>
              • เนื้อวัสดุ: ${currentMaterial}<br>
              • ขนาดชิ้นงาน: ${currentWidth} x ${currentHeight} ซม. (ได้ประมาณ ${pcsPerSheet} ดวง/แผ่น)<br>
              • จำนวนดวงรวมโดยประมาณ: ${totalPcs} ดวง<br>
              • หมายเหตุ: ${notes}
            </td>
            <td class="text-right">฿${currentRate.toLocaleString()}</td>
            <td class="text-right">${currentQty} แผ่น A4</td>
            <td class="text-right">฿${subtotal.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>

      <div class="summary">
        <div class="summary-row"><span>รวมค่าผลิต:</span><span>฿${subtotal.toLocaleString()}</span></div>
        ${discountAmount > 0 ? `<div class="summary-row" style="color: #16a34a;"><span>ส่วนลดโค้ด (${appliedCodeName}):</span><span>- ฿${discountAmount.toLocaleString()}</span></div>` : ''}
        <div class="summary-row"><span>ค่าจัดส่งพัสดุ:</span><span>${shipping === 0 ? 'ส่งฟรี! (฿0)' : '฿' + shipping}</span></div>
        <div class="summary-row summary-total"><span>ยอดรวมสุทธิ:</span><span>฿${finalTotal.toLocaleString()}</span></div>
      </div>

      <div class="footer">
        <strong>หมายเหตุ:</strong><br>
        1. เอกสารฉบับนี้เป็นใบเสนอราคาประเมินเบื้องต้นจากระบบออนไลน์ของ Flawless.Store<br>
        2. หากต้องการยืนยันการสั่งผลิต กรุณาส่งไฟล์งานและใบเสนอราคานี้ที่ LINE Official: <strong>@686bbdxs</strong>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); }, 500);
        };
      </script>
    </body>
    </html>
  `);
  printWin.document.close();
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
// === DARK / LIGHT THEME TOGGLE ===
function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-mode');
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = isDark ? '☀️ โหมดสว่าง' : '🌙 โหมดมืด';
  }
  localStorage.setItem('flawless_theme', isDark ? 'dark' : 'light');
}

// โหลดธีมที่ลูกค้าเคยเลือกไว้ตอนเปิดเว็บ
if (localStorage.getItem('flawless_theme') === 'dark') {
  document.body.classList.add('dark-mode');
  const btn = document.getElementById('themeToggleBtn');
  if (btn) btn.textContent = '☀️ โหมดสว่าง';
}
// === PREVIEW ZOOM MODULE ===
let currentZoom = 1;

function zoomPreview(delta) {
  currentZoom = Math.min(2.5, Math.max(0.6, +(currentZoom + delta).toFixed(1)));
  applyPreviewZoom();
}

function resetZoom() {
  currentZoom = 1;
  applyPreviewZoom();
}

function applyPreviewZoom() {
  const box = document.getElementById('mockupBox');
  const label = document.getElementById('zoomLevelText');
  if (box) {
    box.style.transform = `scale(${currentZoom})`;
    box.style.transition = 'transform 0.2s ease';
  }
  if (label) {
    label.textContent = Math.round(currentZoom * 100) + '%';
  }
}
// === RECEIPT VERIFICATION MODAL ===
window.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const billParam = params.get('b');
  if (!billParam) return;

  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;';

  try {
    const parts = billParam.split('-');
    if (parts.length < 11) throw new Error('Invalid format');

    const sig = parts.pop();
    const imgCode = parts.pop();
    const [sCode, mCode, lCode, sizeStr, qtyRaw, code, discountStr, shippingStr, totalStr] = parts;
    const rawPayload = [sCode, mCode, lCode, sizeStr, qtyRaw, code, discountStr, shippingStr, totalStr, imgCode].join('-');
    if (sig !== makeFlawlessSig(rawPayload)) throw new Error('Signature mismatch');

    const sRev = { '1': 'ไดคัทตามทรง (Die-cut)', '2': 'วงกลม (Circle)', '3': 'สี่เหลี่ยม (Square)' };
    const mRev = { '1': 'PP ด้าน/เงา (กันน้ำ 100%)', '2': 'PVC ด้าน/เงา (กันน้ำ)', '3': 'CLEAR ใส (กันน้ำ)', '4': 'กระดาษด้าน/เงา', '5': 'กระดาษคราฟท์', '6': 'โฮโลแกรม', '7': 'ฟอยล์ทอง/เงิน' };
    const lRev = { '1': 'เคลือบเงา (Gloss)', '2': 'เคลือบด้าน (Matte)' };

    const shape = sRev[sCode] || sCode;
    const mat = mRev[mCode] || mCode;
    const lam = lRev[lCode] || lCode;
    const [qSheet, qPcs] = qtyRaw.split('_');
    const qtyStr = qPcs ? `${qSheet} แผ่น (${Number(qPcs).toLocaleString()} ดวง)` : qtyRaw;
    const imgUrl = (imgCode && imgCode !== '0') ? ('https://' + 'i.ibb.' + 'co/' + imgCode) : '';

    const imgBtnHtml = imgUrl
      ? `<a href="${imgUrl}" target="_blank" style="display:block;text-align:center;margin-top:12px;padding:10px;border-radius:10px;background:#27272a;color:#4ade80;text-decoration:none;font-size:13px;font-weight:600;border:1px solid #3f3f46;">🖼️ เปิดดูไฟล์รูปตัวอย่างงานต้นฉบับ</a>`
      : '';

    modal.innerHTML = `<div style="background:#18181b;border:2px solid #4ade80;border-radius:16px;max-width:440px;width:100%;padding:24px;color:#fafafa;font-family:sans-serif;">
      <div style="color:#4ade80;font-weight:700;font-size:18px;margin-bottom:4px;">✓ บิลของแท้จากระบบ Flawless.Store</div>
      <div style="font-size:12px;color:#a1a1aa;margin-bottom:16px;">ข้อมูลสเปกและยอดเงินถูกต้อง 100% ไม่มีการแก้ไข</div>
      <div style="font-size:13px;line-height:1.8;border-top:1px solid #27272a;border-bottom:1px solid #27272a;padding:12px 0;">
        <div><strong>รูปทรง:</strong> ${shape}</div>
        <div><strong>เนื้อวัสดุ:</strong> ${mat}</div>
        <div><strong>การเคลือบผิว:</strong> ${lam}</div>
        <div><strong>ขนาด:</strong> ${sizeStr} ซม.</div>
        <div><strong>จำนวน:</strong> ${qtyStr}</div>
        <div><strong>โค้ดส่วนลด (${code === '0' ? 'ไม่ได้ใช้' : code}):</strong> <span style="color:#4ade80;">-฿${discountStr}</span></div>
        <div><strong>ค่าจัดส่ง:</strong> ฿${shippingStr}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:14px;">
        <span style="font-size:15px;font-weight:600;">ยอดประเมินสุทธิ:</span>
        <span style="font-size:24px;font-weight:700;color:#4ade80;">฿${Number(totalStr).toLocaleString()}</span>
      </div>
      ${imgBtnHtml}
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
});

