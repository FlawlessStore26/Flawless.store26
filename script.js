const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuButton?.addEventListener('click', () => { const isOpen = nav.classList.toggle('open'); menuButton.setAttribute('aria-expanded', String(isOpen)); });
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); menuButton?.setAttribute('aria-expanded', 'false'); }));

const LINE_URL = 'https://line.me/R/ti/p/@686bbdxs';
const quoteForm = document.getElementById('quoteForm');
quoteForm?.addEventListener('submit', async (event) => {
  event.preventDefault(); const data = new FormData(quoteForm); const file = quoteForm.elements.artwork.files[0];
  const details = ['สวัสดีครับ/ค่ะ ต้องการขอใบเสนอราคาผลิตสติกเกอร์', `ชื่อผู้ติดต่อ: ${data.get('name')}`, `เบอร์โทรศัพท์: ${data.get('phone')}`, `อีเมล: ${data.get('email') || '-'}`, `ประเภทงาน: ${data.get('type')}`, `จำนวน: ${data.get('quantity')}`, `รายละเอียด: ${data.get('details') || '-'}`, `ไฟล์แนบ: ${file ? file.name + ' (จะส่งไฟล์ใน LINE เพิ่มเติม)' : 'ไม่มี'}`].join('\n');
  const status = quoteForm.querySelector('.form-status'); try { await navigator.clipboard.writeText(details); status.textContent = 'คัดลอกรายละเอียดแล้ว กรุณาวางข้อความในแชต LINE และแนบไฟล์เพิ่มเติมถ้ามี'; } catch { status.textContent = 'กรุณากรอกรายละเอียดในแชต LINE'; } window.open(LINE_URL, '_blank', 'noopener');
});

const rescaleForm = document.getElementById('rescaleForm');
const fileInput = document.getElementById('rescaleFile');
const statusEl = document.getElementById('rescaleStatus');
const results = document.getElementById('rescaleResults');
const submitBtn = document.getElementById('rescaleSubmit');
let originalObjectUrl = null; let resultUrl = null; let originalName = 'image';

fileInput?.addEventListener('change', () => {
  const f = fileInput.files?.[0];
  if (!f) return;
  if (originalObjectUrl) URL.revokeObjectURL(originalObjectUrl);
  originalObjectUrl = URL.createObjectURL(f);
  document.getElementById('originalPreview').src = originalObjectUrl;
  originalName = f.name.replace(/\.[^.]+$/, '');
  statusEl.textContent = `เลือกไฟล์แล้ว: ${f.name}`;
  results.hidden = true;
});

function upscaleAndSharpen(img, scale) {
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const src = imgData.data;
  const out = ctx.createImageData(w, h);
  const dst = out.data;
  const mix = 0.28;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; dst[i + 3] = src[i + 3];
        continue;
      }
      const up = ((y - 1) * w + x) * 4;
      const dn = ((y + 1) * w + x) * 4;
      const lt = (y * w + (x - 1)) * 4;
      const rt = (y * w + (x + 1)) * 4;

      for (let c = 0; c < 3; c++) {
        const sharp = 5 * src[i + c] - src[up + c] - src[dn + c] - src[lt + c] - src[rt + c];
        const val = src[i + c] * (1 - mix) + sharp * mix;
        dst[i + c] = Math.min(255, Math.max(0, val));
      }
      dst[i + 3] = src[i + 3];
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas.toDataURL('image/png');
}

rescaleForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const file = fileInput.files?.[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    statusEl.textContent = 'รองรับเฉพาะ JPG, PNG หรือ WEBP';
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    statusEl.textContent = 'ไฟล์ใหญ่เกิน 4 MB กรุณาย่อขนาดภาพก่อนอัปโหลด';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'กำลังประมวลผล...';
  statusEl.textContent = 'กำลังเพิ่มความละเอียดและปรับความคมชัดของภาพ...';
  results.hidden = true;

  try {
    const scale = parseInt(rescaleForm.elements.scale.value, 10) || 2;
    const img = new Image();
    img.src = originalObjectUrl;
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });

    await new Promise(r => setTimeout(r, 80));
    resultUrl = upscaleAndSharpen(img, scale);

    document.getElementById('resultPreview').src = resultUrl;
    const dl = document.getElementById('downloadResult');
    dl.href = resultUrl;
    dl.download = `${originalName}-flawless-${scale}x.png`;
    results.hidden = false;
    statusEl.textContent = `เสร็จแล้ว! ขยายความละเอียด ${scale}x (${img.naturalWidth * scale}×${img.naturalHeight * scale} px) เรียบร้อย`;
  } catch (err) {
    statusEl.textContent = 'เกิดข้อผิดพลาดในการประมวลผลภาพ กรุณาลองใหม่อีกครั้ง';
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'เริ่ม AI Rescale <span>✳</span>';
  }
});

document.getElementById('sendToLine')?.addEventListener('click', () => {
  const message = `สวัสดีครับ/ค่ะ ส่งไฟล์งานจาก Flawless AI Rescale\nชื่อไฟล์ต้นฉบับ: ${originalName}\nกรุณาดาวน์โหลดไฟล์ที่ปรับแล้วแนบส่งในแชตนี้ครับ/ค่ะ`;
  navigator.clipboard?.writeText(message).catch(() => {});
  window.open(LINE_URL, '_blank', 'noopener');
});
