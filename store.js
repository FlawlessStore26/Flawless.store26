// === รายการสินค้าใน Store (แก้ไขชื่อ รูปภาพ และราคาได้ตรงนี้ครับ) ===
const STORE_PRODUCTS = [
  {
    id: 'p1',
    name: 'สติกเกอร์เซ็ต Flawless Racing V.1',
    desc: 'PVC กันน้ำ 100% เคลือบด้าน (1 แผ่น A4)',
    price: 65,
    image: 'logo.png.png'
  },
  {
    id: 'p2',
    name: 'สติกเกอร์แต่งซิ่ง โฮโลแกรม',
    desc: 'PET โฮโลแกรมสะท้อนแสงวิบวับ ขนาด 10x5 ซม.',
    price: 35,
    image: 'logo.png.png'
  },
  {
    id: 'p3',
    name: 'พวงกุญแจอะคริลิค Flawless Studio',
    desc: 'พิมพ์ 2 ด้าน หนา 3 มม. พร้อมห่วงโซ่ไข่ปลา',
    price: 89,
    image: 'logo.png.png'
  },
  {
    id: 'p4',
    name: 'ป้ายสติกเกอร์ติดกล้องวงจรปิด (CCTV)',
    desc: 'PVC กันแดดกันฝน ทนทาน 2-3 ปี (แพ็ก 2 แผ่น)',
    price: 59,
    image: 'logo.png.png'
  }
];

let cart = {};
const STORE_CODES = {
  "FLAWLESS10": 0.10,
  "SHXTZ10": 0.10
};
let storeDiscountRate = 0;
let storeAppliedCode = "";

function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  grid.innerHTML = STORE_PRODUCTS.map(p => {
    const qty = cart[p.id] || 0;
    return '<div class="product-card">' +
      '<div>' +
        '<img src="' + p.image + '" alt="' + p.name + '" class="product-img" onerror="this.style.display=\'none\'">' +
        '<div class="product-body">' +
          '<div class="product-title">' + p.name + '</div>' +
          '<div class="product-desc">' + p.desc + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="product-body" style="padding-top:0;">' +
        '<div class="product-footer">' +
          '<span style="font-weight:700; font-size:16px;">฿' + p.price + '</span>' +
          '<div class="qty-box">' +
            '<button type="button" class="qty-btn" onclick="updateCart(\'' + p.id + '\', -1)">-</button>' +
            '<span style="min-width:20px; text-align:center; font-weight:600;">' + qty + '</span>' +
            '<button type="button" class="qty-btn" onclick="updateCart(\'' + p.id + '\', 1)">+</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function updateCart(id, delta) {
  const current = cart[id] || 0;
  const next = Math.max(0, current + delta);
  if (next === 0) {
    delete cart[id];
  } else {
    cart[id] = next;
  }
  renderProducts();
  calculateStoreTotal();
}

function applyStorePromo() {
  const inputEl = document.getElementById('storePromoInput');
  const msgEl = document.getElementById('storePromoMsg');
  if (!inputEl || !msgEl) return;

  const code = inputEl.value.trim().toUpperCase();
  if (STORE_CODES[code]) {
    storeDiscountRate = STORE_CODES[code];
    storeAppliedCode = code;
    msgEl.style.color = "#4ade80";
    msgEl.textContent = "✓ ใช้โค้ด " + code + " สำเร็จ! ลด " + (storeDiscountRate * 100) + "%";
  } else {
    storeDiscountRate = 0;
    storeAppliedCode = "";
    msgEl.style.color = "#f87171";
    msgEl.textContent = "✕ ไม่พบโค้ดส่วนลดนี้";
  }
  calculateStoreTotal();
}

function calculateStoreTotal() {
  const listEl = document.getElementById('cartItemsList');
  let subtotal = 0;
  let itemLines = [];

  STORE_PRODUCTS.forEach(p => {
    const qty = cart[p.id] || 0;
    if (qty > 0) {
      const itemTotal = p.price * qty;
      subtotal += itemTotal;
      itemLines.push('<div style="display:flex; justify-content:space-between;"><span>' + p.name + ' x' + qty + '</span><span style="font-weight:600;">฿' + itemTotal + '</span></div>');
    }
  });

  if (itemLines.length === 0) {
    listEl.innerHTML = '<span style="color:#a1a1aa;">ยังไม่ได้เลือกสินค้า (กดปุ่ม + ที่สินค้าด้านซ้าย)</span>';
    document.getElementById('storeShipping').textContent = '฿0';
    document.getElementById('storeTotalPrice').textContent = '฿0';
    updateStoreLineLink(0);
    return;
  }

  listEl.innerHTML = itemLines.join('');
  const discount = Math.floor(subtotal * storeDiscountRate);
  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount >= 300 ? 0 : 50;
  const finalTotal = afterDiscount + shipping;

  document.getElementById('storeShipping').textContent = shipping === 0 ? 'ส่งฟรี! (฿0)' : '+ ฿' + shipping;
  document.getElementById('storeTotalPrice').textContent = '฿' + finalTotal.toLocaleString();

  updateStoreLineLink(finalTotal);
}

function updateStoreLineLink(finalTotal) {
  const btn = document.getElementById('storeLineBtn');
  if (!btn) return;
  const lineId = '@686bbdxs';

  let orderDetails = [];
  STORE_PRODUCTS.forEach(p => {
    if (cart[p.id] > 0) {
      orderDetails.push('• ' + p.name + ' x ' + cart[p.id] + ' ชิ้น (฿' + (p.price * cart[p.id]) + ')');
    }
  });

  if (orderDetails.length === 0) {
    btn.href = '#';
    btn.onclick = function(e) {
      e.preventDefault();
      alert('กรุณากดปุ่ม + เลือกสินค้าอย่างน้อย 1 รายการก่อนสั่งซื้อครับ');
    };
    return;
  }

  const promoText = storeAppliedCode ? '• โค้ดส่วนลด: ' + storeAppliedCode + ' (ลด ' + (storeDiscountRate * 100) + '%)\n' : '';
  const msg = 'สวัสดีครับ สนใจสั่งซื้อสินค้าจาก Flawless.Store\n' +
              orderDetails.join('\n') + '\n' +
              promoText +
              '• ยอดรวมสุทธิ: ฿' + finalTotal.toLocaleString();

  const text = encodeURIComponent(msg);
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  if (isMobile) {
    btn.href = 'https://' + 'line.me/R/oaMessage/' + lineId + '/?' + text;
    btn.onclick = null;
  } else {
    btn.href = 'https://' + 'line.me/R/ti/p/' + lineId;
    btn.onclick = function() {
      navigator.clipboard.writeText(msg);
      alert('คัดลอกรายการสั่งซื้อเรียบร้อยแล้ว! กดวาง (Ctrl+V) ในแชท LINE ได้เลยครับ');
    };
  }
}

function toggleThemeStore() {
  document.body.classList.toggle('dark-theme');
  document.body.classList.toggle('dark-mode');
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = document.body.classList.contains('dark-theme') ? '☀️ โหมดสว่าง' : '🌙 โหมดมืด';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  calculateStoreTotal();
});
