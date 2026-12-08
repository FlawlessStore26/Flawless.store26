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
let aiUpscaler = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

async function initAI() {
  if (aiUpscaler) return aiUpscaler;
  const host = 'https://cdn.' + 'jsdelivr.net/npm/';
  await loadScript(host + '@tensorflow/tfjs@4.17.0/dist/tf.min.js');
  await loadScript(host + '@upscalerjs/default-model@1.0.0-beta.16/dist/umd/index.min.js');
  await loadScript(host + 'upscaler@1.0.0-beta.16/dist/browser/umd/upscaler.min.js');
  aiUpscaler = new window.Upscaler({ model: window.DefaultUpscalerJSModel });
  return aiUpscaler;
}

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
  submitBtn.textContent = 'AI กำลังวาดรายละเอียด...';
  statusEl.textContent = 'กำลังโหลดโมเดล AI และเพิ่มความคมชัด (ครั้งแรกอาจใช้เวลา 15-30 วินาที)...';
  results.hidden = true;

  try {
    const rawScale = String(rescaleForm.elements.scale.value || '2');
    const scale = rawScale.includes('4') ? 4 : 2;

    const upscaler = await initAI();
    const img = new Image();
    img.src = originalObjectUrl;
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });

    let upscaledSrc = await upscaler.upscale(img, { patchSize: 64, padding: 2 });

    if (scale === 4) {
      statusEl.textContent = 'กำลังขยายต่อระดับ 4x ให้คมชัดสูงสุด...';
      const img2 = new Image();
      img2.src = upscaledSrc;
      await new Promise((resolve, reject) => { img2.onload = resolve; img2.onerror = reject; });
      upscaledSrc = await upscaler.upscale(img2, { patchSize: 64, padding: 2 });
    }

    resultUrl = upscaledSrc;
    document.getElementById('resultPreview').src = resultUrl;
    const dl = document.getElementById('downloadResult');
    dl.href = resultUrl;
    dl.download = `${originalName}-flawless-ai-${scale}x.png`;
    results.hidden = false;
    statusEl.textContent = `เสร็จแล้ว! AI ขยายความละเอียด ${scale}x (${img.naturalWidth * scale}×${img.naturalHeight * scale} px) เรียบร้อย`;
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'เกิดข้อผิดพลาดในการรัน AI กรุณารีเฟรชหน้าเว็บหรือใช้ภาพที่ขนาดเล็กลง';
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
