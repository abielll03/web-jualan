document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('productsGrid');
  const detail = document.getElementById('productDetail');
  const backBtn = document.getElementById('backBtn');

  const detailTitle = document.getElementById('detailTitle');
  const detailPrice = document.getElementById('detailPrice');
  const detailDesc = document.getElementById('detailDesc');
  const detailMedia = document.querySelector('.detail-media'); // <-- Seleksi elemen media

  // === INI TOMBOL BARU KAMU ===
  const addCartBtn = document.getElementById('addCartBtn');
  const shareBtn = document.getElementById('shareBtn');
  // ============================

  // attach listeners to all "View More" buttons
  grid.querySelectorAll('.view-more').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      openProductDetail(card);
    });
  });

  // Back button
  backBtn.addEventListener('click', closeProductDetail);

  // open detail function
  function openProductDetail(card){
    // gather data
    const name = card.getAttribute('data-name') || 'Product';
    const price = card.getAttribute('data-price') || 'Rp0';
    const desc = card.getAttribute('data-desc') || '';
    const imageSrc = card.getAttribute('data-image') || ''; // <-- Ambil URL gambar

    // set detail contents
    detailTitle.textContent = name;
    detailPrice.textContent = price;
    detailDesc.textContent = desc;

    // **BARU**: Sisipkan gambar ke dalam detail overlay
    if (imageSrc) {
        detailMedia.innerHTML = `<img src="${imageSrc}" alt="${name}" style="width:100%; height:auto; border-radius:16px; object-fit: cover;">`;
    } else {
        detailMedia.innerHTML = `<div class="img-placeholder">Image</div>`;
    }

    // Simpen data produk ini biar bisa di-share
    detail.currentProductData = { name, price, desc, imageSrc }; // <-- Tambahin imageSrc juga

    // visual chain:
    // 1) mark other cards to slide away
    const allCards = Array.from(grid.querySelectorAll('.product-card'));
    allCards.forEach(c => {
      c.classList.remove('focused');
      if(c !== card) c.classList.add('transition-out');
    });

    // 2) emphasize clicked card
    card.classList.add('focused');

    // 3) show detail overlay after a short delay so slide animation feels smooth
    setTimeout(() => {
      detail.setAttribute('aria-hidden', 'false');
      // set style color based on card data-color for nice accent
      const colorVar = card.getAttribute('data-color') || '--accent';
      try {
        const computed = getComputedStyle(document.documentElement).getPropertyValue(colorVar);
        // apply color to accent variable for the overlay if found
        if (computed && computed.trim().length) {
          document.documentElement.style.setProperty('--accent', computed.trim());
        }
      } catch (err) {
        // ignore if invalid var
      }
      // focus the back button for keyboard users
      backBtn.focus();
    }, 260);
  }

  // close detail
  function closeProductDetail(){
    // hide overlay
    detail.setAttribute('aria-hidden', 'true');

    // **BARU**: Bersihkan gambar saat menutup detail
    detailMedia.innerHTML = `<div class="img-placeholder">Image</div>`;

    // reverse animations on cards
    const allCards = Array.from(grid.querySelectorAll('.product-card'));
    allCards.forEach((c, i) => {
      // remove focused class
      c.classList.remove('focused');
      // small timeout stagger for nicer re-appearance
      setTimeout(()=> c.classList.remove('transition-out'), i * 60);
    });

    // restore accent color to default after close (optional)
    setTimeout(()=> {
      document.documentElement.style.setProperty('--accent', '#8b5e3c');
    }, 600);
  }

  // === INI FUNGSI BARU BUAT TOMBOLMU ===

  // 1. Tombol Add to Cart (Demo)
  addCartBtn.addEventListener('click', () => {
    const product = detail.currentProductData;
    if (product) {
      alert(`"${product.name}" (${product.price}) ditambahin ke keranjang! (Tapi boong, ini cuma demo hehe)`);
    }
  });

  // 2. Tombol Share (Pake Web Share API)
  shareBtn.addEventListener('click', () => {
    const product = detail.currentProductData;

    // Cek dulu browser-nya support navigator.share apa enggak
    if (navigator.share && product) {
      navigator.share({
        title: product.name,
        text: `Eh, cek produk ini deh: "${product.name}" (${product.price}) di MiniShop! ${product.desc}`,
        url: window.location.href // Ini nge-share URL halaman sekarang.
        // Kamu bisa ganti ke URL produk spesifik kalo ada
      })
      .then(() => console.log('Berhasil share!'))
      .catch((error) => console.log('Gagal share:', error));
    } else {
      // Fallback kalo browser gak support (misal di Chrome desktop)
      alert('Duh, browser kamu belum support fitur share ini, atau datanya gak ada :(');
    }
  });
  // =====================================


  // small nicety: smooth scroll for nav anchors
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (ev) => {
      const target = document.querySelector(a.getAttribute('href'));
      if(target){
        ev.preventDefault();
        target.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
  });

  // update footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  // optional: close overlay with ESC
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && detail.getAttribute('aria-hidden') === 'false'){
      closeProductDetail();
    }
  });

  // hamburger toggle for small screens
  const ham = document.getElementById('hamburgerBtn');
  const nav = document.getElementById('mainNav');
  ham && ham.addEventListener('click', ()=>{
    const expanded = ham.getAttribute('aria-expanded') === 'true';
    ham.setAttribute('aria-expanded', String(!expanded));
    if(nav) nav.classList.toggle('is-open'); // Pake class 'is-open'
  });
});