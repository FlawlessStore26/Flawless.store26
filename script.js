const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuButton?.addEventListener('click', () => { const isOpen = nav.classList.toggle('open'); menuButton.setAttribute('aria-expanded', String(isOpen)); });
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); menuButton?.setAttribute('aria-expanded', 'false'); }));

const LINE_URL = 'https://line.me' + '/R/ti/p/@686bbdxs';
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

function crispUpscale(img, scale) {
  let currCanvas = document.createElement('canvas');
  currCanvas.width = img.naturalWidth;
  currCanvas.height = img.naturalHeight;
  currCanvas.getContext('2d').drawImage(img, 0, 0);

  // ขยายทีละ 2 เท่าแบบรักษารายละเอียดเส้นขอบสูงสุด
  const steps = scale === 4 ? 2 : 1;
  for (let s = 0; s < steps; s++) {
    const nextW = currCanvas.width * 2;
    const nextH = currCanvas.height * 2;
    const nextCanvas = document.createElement('canvas');
    nextCanvas.width = nextW;
    nextCanvas.height = nextH;
    const ctx = nextCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(currCanvas, 0, 0, nextW, nextH);

    // ดึงความคมชัดของเส้นขอบ (Unsharp Mask) ในแต่ละขั้นเพื่อลบความเบลอ
    const imgData = ctx.getImageData(0, 0, nextW, nextH);
    const src = imgData.data;
    const out = ctx.createImageData(nextW, nextH);
    const dst = out.data;
    const amount = 0.55;

    for (let y = 0; y < nextH; y++) {
      for (let x = 0; x < nextW; x++) {
        const i = (y * nextW + x) * 4;
        if (x === 0 || y === 0 || x === nextW - 1 || y === nextH - 1) {
          dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; dst[i + 3] = src[i + 3];
          continue;
        }
        const up = ((y - 1) * nextW + x) * 4;
        const dn = ((y + 1) * nextW + x) * 4;
        const lt = (y * nextW + (x - 1)) * 4;
        const rt = (y * nextW + (x + 1)) * 4;

        for (let c = 0; c < 3; c++) {
          const laplacian = 4 * src[i + c] - src[up + c] - src[dn + c] - src[lt + c] - src[rt + c];
          const val = src[i + c] + laplacian * amount;
          dst[i + c] = Math.min(255, Math.max(0, val));
        }
        dst[i + 3] = src[i + 3];
      }
    }
    ctx.putImageData(out, 0, 0);
    currCanvas = nextCanvas;
  }

  return currCanvas;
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
  submitBtn.textContent = 'กำลังเพิ่มความคมชัด...';
  statusEl.textContent = 'กำลังขยายความละเอียดเต็มขนาดและดึงเส้นขอบให้คมชัด...';
  results.hidden = true;

  try {
    const rawScale = String(rescaleForm.elements.scale.value || '2');
    const scale = rawScale.includes('4') ? 4 : 2;

    const img = new Image();
    img.src = originalObjectUrl;
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });

    await new Promise(r => setTimeout(r, 60));
    const finalCanvas = crispUpscale(img, scale);
    resultUrl = finalCanvas.toDataURL('image/png');

    document.getElementById('resultPreview').src = resultUrl;
    const dl = document.getElementById('downloadResult');
    dl.href = resultUrl;
    dl.download = `${originalName}-flawless-${scale}x.png`;
    results.hidden = false;
    statusEl.textContent = `เสร็จแล้ว! ขยายความละเอียดเต็มขนาด ${scale}x (${finalCanvas.width}×${finalCanvas.height} px) เรียบร้อย`;
  } catch (err) {
    console.error(err);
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
