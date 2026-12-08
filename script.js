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
fileInput?.addEventListener('change', () => { const f=fileInput.files?.[0]; if(!f)return; if(originalObjectUrl)URL.revokeObjectURL(originalObjectUrl); originalObjectUrl=URL.createObjectURL(f); document.getElementById('originalPreview').src=originalObjectUrl; originalName=f.name.replace(/\.[^.]+$/, ''); statusEl.textContent=`เลือกไฟล์แล้ว: ${f.name}`; results.hidden=true; });
rescaleForm?.addEventListener('submit', async (event) => {
  event.preventDefault(); const file=fileInput.files?.[0]; if(!file)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){statusEl.textContent='รองรับเฉพาะ JPG, PNG หรือ WEBP';return;}
  if(file.size>4*1024*1024){statusEl.textContent='ไฟล์ใหญ่เกิน 4 MB กรุณาย่อขนาดภาพก่อนอัปโหลด';return;}
  submitBtn.disabled=true; submitBtn.textContent='กำลังประมวลผล...'; statusEl.textContent='กำลังส่งภาพไปยัง AI อาจใช้เวลาสักครู่ กรุณาอย่าปิดหน้านี้'; results.hidden=true;
  try { const body=new FormData(); body.append('image',file); body.append('scale',rescaleForm.elements.scale.value); const response=await fetch('/.netlify/functions/rescale',{method:'POST',body}); const data=await response.json(); if(!response.ok)throw new Error(data.error||'ไม่สามารถประมวลผลภาพได้'); resultUrl=data.output; document.getElementById('resultPreview').src=resultUrl; const dl=document.getElementById('downloadResult'); dl.href=resultUrl; dl.download=`${originalName}-flawless-ai.png`; results.hidden=false; statusEl.textContent='เสร็จแล้ว! กรุณาเปรียบเทียบภาพและตรวจสอบก่อนใช้ผลิต';
  } catch(err){statusEl.textContent=err.message.includes('Failed to fetch')?'ยังเชื่อมต่อระบบ AI ไม่ได้ กรุณาตรวจสอบว่าติดตั้ง API Key และ Deploy ผ่าน Netlify ที่รองรับ Functions แล้ว':err.message;} finally {submitBtn.disabled=false; submitBtn.innerHTML='เริ่ม AI Rescale <span>✳</span>';}
});
document.getElementById('sendToLine')?.addEventListener('click',()=>{ const message=`สวัสดีครับ/ค่ะ ส่งไฟล์งานจาก Flawless AI Rescale\nชื่อไฟล์ต้นฉบับ: ${originalName}\nไฟล์ที่ปรับแล้ว: ${resultUrl||'-'}\nรบกวนตรวจสอบไฟล์ก่อนผลิตครับ/ค่ะ`; navigator.clipboard?.writeText(message).catch(()=>{}); window.open(LINE_URL,'_blank','noopener'); });
