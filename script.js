document.addEventListener('DOMContentLoaded', function () {
  var menuItems = document.querySelectorAll('.menu-item');
  if (!menuItems.length) return;

  var storageWarning = '';
  var cart = [];
  try {
    var savedCart = localStorage.getItem('janma-cart');
    if (savedCart) {
      var parsedCart = JSON.parse(savedCart);
      if (!Array.isArray(parsedCart) || parsedCart.some(function (item) {
        return !item || typeof item.name !== 'string' ||
          !Number.isFinite(item.price) || item.price <= 0 ||
          !Number.isInteger(item.quantity) || item.quantity <= 0;
      })) {
        throw new Error('Invalid saved cart data');
      }
      cart = parsedCart;
    }
  } catch (error) {
    storageWarning = 'Keranjang tidak bisa dibaca dari penyimpanan browser. Pesanan hanya tersimpan selama halaman ini terbuka.';
    cart = [];
  }

  var cartButton = document.createElement('button');
  cartButton.className = 'cart-fab';
  cartButton.type = 'button';
  cartButton.setAttribute('aria-label', 'Buka keranjang');
  cartButton.innerHTML =
    '<svg class="cart-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L22 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>' +
    '<span class="cart-fab-label">Keranjang</span><span class="cart-fab-total"></span>' +
    '<span class="cart-count">0</span>';

  var cartModal = document.createElement('div');
  cartModal.className = 'cart-modal';
  cartModal.hidden = true;
  cartModal.innerHTML =
    '<div class="cart-backdrop" data-cart-close></div>' +
    '<section class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">' +
      '<button class="cart-close" type="button" aria-label="Tutup keranjang" data-cart-close>&times;</button>' +
      '<div class="cart-view">' +
        '<p class="cart-eyebrow">PESANAN JANMA</p><h2 id="cart-title">Keranjang Anda</h2>' +
        '<p class="cart-subtitle">Cek pilihan menu sebelum melanjutkan.</p>' +
        '<p class="cart-storage-notice" role="status" hidden></p>' +
        '<div class="cart-lines"></div><div class="cart-total"></div>' +
        '<button class="btn btn-primary cart-checkout" type="button"><span>Lanjut ke pembayaran</span><span aria-hidden="true">→</span></button>' +
      '</div>' +
      '<form class="checkout-view" hidden>' +
        '<p class="cart-eyebrow">LANGKAH TERAKHIR</p><h2>Pembayaran</h2>' +
        '<p class="checkout-total"></p>' +
        '<fieldset class="payment-options"><legend>Pilih metode pembayaran</legend>' +
          '<label class="payment-option"><input type="radio" name="payment-method" value="QRIS" required><span class="payment-option-icon" aria-hidden="true">▦</span><span><strong>QRIS</strong><small>Scan kode di kasir</small></span><span class="payment-check" aria-hidden="true">✓</span></label>' +
          '<label class="payment-option"><input type="radio" name="payment-method" value="Cash / Tunai" required><span class="payment-option-icon" aria-hidden="true">Rp</span><span><strong>Cash / Tunai</strong><small>Bayar langsung di kasir</small></span><span class="payment-check" aria-hidden="true">✓</span></label>' +
          '<label class="payment-option"><input type="radio" name="payment-method" value="Debit" required><span class="payment-option-icon" aria-hidden="true">▰</span><span><strong>Kartu debit</strong><small>Semua bank, melalui kasir</small></span><span class="payment-check" aria-hidden="true">✓</span></label>' +
          '<label class="payment-option"><input type="radio" name="payment-method" value="Transfer Bank" required><span class="payment-option-icon" aria-hidden="true">⌂</span><span><strong>Transfer bank</strong><small>Konfirmasi ke kasir</small></span><span class="payment-check" aria-hidden="true">✓</span></label>' +
        '</fieldset>' +
        '<p class="payment-note">Pembayaran belum diproses otomatis. QRIS, debit, dan transfer perlu diselesaikan melalui kasir atau kanal resmi Janma.</p>' +
        '<button class="btn btn-primary receipt-submit" type="submit"><span>Buat bon pesanan</span><span aria-hidden="true">→</span></button>' +
        '<button class="cart-back" type="button">Kembali ke keranjang</button>' +
      '</form>' +
      '<section class="receipt-view" hidden aria-live="polite"></section>' +
    '</section>';
  document.body.appendChild(cartButton);
  document.body.appendChild(cartModal);

  function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR', maximumFractionDigits: 0
    }).format(amount);
  }

  function cartTotal() {
    return cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
  }

  function saveCart() {
    try {
      localStorage.setItem('janma-cart', JSON.stringify(cart));
    } catch (error) {
      storageWarning = 'Browser tidak dapat menyimpan keranjang. Pesanan hanya tersimpan selama halaman ini terbuka.';
    }
    renderCart();
  }

  function renderCart() {
    var lineContainer = cartModal.querySelector('.cart-lines');
    var count = cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
    cartButton.querySelector('.cart-count').textContent = count;
    cartButton.querySelector('.cart-fab-total').textContent = count ? formatRupiah(cartTotal()) : '';
    lineContainer.replaceChildren();

    if (!cart.length) {
      var emptyMessage = document.createElement('p');
      emptyMessage.className = 'cart-empty';
      emptyMessage.textContent = 'Keranjang masih kosong. Tambahkan menu favorit Anda.';
      lineContainer.appendChild(emptyMessage);
    } else {
      cart.forEach(function (item) {
        var line = document.createElement('div');
        line.className = 'cart-line';
        line.innerHTML =
          '<div><strong></strong><span></span></div>' +
          '<div class="quantity-control">' +
            '<button type="button" data-quantity="-1" aria-label="Kurangi">−</button>' +
            '<span></span><button type="button" data-quantity="1" aria-label="Tambah">+</button>' +
          '</div>';
        line.querySelector('strong').textContent = item.name;
        line.querySelector('div > span').textContent = formatRupiah(item.price) + ' / item';
        line.querySelector('.quantity-control span').textContent = item.quantity;
        line.querySelectorAll('[data-quantity]').forEach(function (button) {
          button.addEventListener('click', function () {
            var currentItem = cart.find(function (entry) { return entry.name === item.name; });
            if (!currentItem) return;
            currentItem.quantity += Number(button.dataset.quantity);
            if (currentItem.quantity <= 0) {
              cart = cart.filter(function (entry) { return entry.name !== item.name; });
            }
            saveCart();
          });
        });
        lineContainer.appendChild(line);
      });
    }

    cartModal.querySelector('.cart-total').textContent = 'Total: ' + formatRupiah(cartTotal());
    cartModal.querySelector('.checkout-total').textContent = 'Total pesanan: ' + formatRupiah(cartTotal());
    cartModal.querySelector('.cart-checkout').disabled = cart.length === 0;
    var notice = cartModal.querySelector('.cart-storage-notice');
    notice.textContent = storageWarning;
    notice.hidden = !storageWarning;
  }

  menuItems.forEach(function (row) {
    var nameElement = row.querySelector('.menu-item-name');
    var priceElement = row.querySelector('.menu-item-price');
    if (!nameElement || !priceElement) return;

    var name = nameElement.childNodes[0].textContent.trim();
    var priceSpans = Array.from(priceElement.querySelectorAll('span'));
    var prices = priceSpans.length ? priceSpans : [priceElement];
    var group = row.closest('.menu-group');
    var labels = group ? Array.from(group.querySelectorAll('.menu-head-row .menu-price-cols span'))
      .map(function (label) { return label.textContent.trim(); }) : [];
    var actions = document.createElement('div');
    actions.className = 'menu-actions';

    prices.forEach(function (priceNode, index) {
      var match = priceNode.textContent.match(/(\d+)\s*K/i);
      if (!match) return;
      var price = Number(match[1]) * 1000;
      var variant = prices.length > 1 ? labels[index] : '';
      var itemName = variant ? name + ' (' + variant + ')' : name;
      var addButton = document.createElement('button');
      addButton.className = 'menu-add';
      addButton.type = 'button';
      addButton.innerHTML = '<span class="menu-add-icon" aria-hidden="true">+</span><span>Tambah</span>';
      addButton.setAttribute('aria-label', 'Tambah ' + itemName + ' ke keranjang');
      addButton.addEventListener('click', function () {
        var existing = cart.find(function (item) { return item.name === itemName; });
        if (existing) existing.quantity += 1;
        else cart.push({ name: itemName, price: price, quantity: 1 });
        saveCart();
        cartButton.classList.add('cart-bump');
        window.setTimeout(function () { cartButton.classList.remove('cart-bump'); }, 250);
      });
      actions.appendChild(addButton);
    });

    if (actions.children.length) row.appendChild(actions);
  });

  cartButton.addEventListener('click', function () {
    cartModal.hidden = false;
    cartModal.querySelector('.cart-view').hidden = false;
    cartModal.querySelector('.checkout-view').hidden = true;
    cartModal.querySelector('.receipt-view').hidden = true;
  });
  cartModal.querySelectorAll('[data-cart-close]').forEach(function (button) {
    button.addEventListener('click', function () { cartModal.hidden = true; });
  });
  cartModal.querySelector('.cart-checkout').addEventListener('click', function () {
    cartModal.querySelector('.cart-view').hidden = true;
    cartModal.querySelector('.checkout-view').hidden = false;
  });
  cartModal.querySelector('.cart-back').addEventListener('click', function () {
    cartModal.querySelector('.cart-view').hidden = false;
    cartModal.querySelector('.checkout-view').hidden = true;
  });
  cartModal.querySelector('.checkout-view').addEventListener('submit', function (event) {
    event.preventDefault();
    var selectedMethod = cartModal.querySelector('input[name="payment-method"]:checked');
    var method = selectedMethod ? selectedMethod.value : '';
    if (!method || !cart.length) return;

    var orderNumber = 'JAN-' + Date.now().toString().slice(-8);
    var receipt = cartModal.querySelector('.receipt-view');
    receipt.innerHTML =
      '<h2>Bon Pesanan</h2><p class="receipt-number"></p>' +
      '<p class="receipt-date"></p><ul></ul><p class="receipt-total"></p>' +
      '<p class="receipt-method"></p>' +
      '<p class="payment-note">Status: belum dibayar. Silakan selesaikan pembayaran di kasir atau kanal resmi Janma.</p>' +
      '<button class="btn btn-primary print-receipt" type="button">Cetak bon</button> ' +
      '<button class="cart-back new-order" type="button">Pesanan baru</button>';
    receipt.querySelector('.receipt-number').textContent = 'No. ' + orderNumber;
    receipt.querySelector('.receipt-date').textContent = new Date().toLocaleString('id-ID');
    receipt.querySelector('.receipt-total').textContent = 'Total: ' + formatRupiah(cartTotal());
    receipt.querySelector('.receipt-method').textContent = 'Metode pembayaran: ' + method;
    var receiptLines = receipt.querySelector('ul');
    cart.forEach(function (item) {
      var line = document.createElement('li');
      var description = document.createElement('span');
      var price = document.createElement('strong');
      description.textContent = item.quantity + ' × ' + item.name;
      price.textContent = formatRupiah(item.quantity * item.price);
      line.appendChild(description);
      line.appendChild(price);
      receiptLines.appendChild(line);
    });

    cartModal.querySelector('.checkout-view').hidden = true;
    receipt.hidden = false;
    receipt.querySelector('.print-receipt').addEventListener('click', function () { window.print(); });
    receipt.querySelector('.new-order').addEventListener('click', function () {
      cart = [];
      saveCart();
      cartModal.hidden = true;
      receipt.hidden = true;
      cartModal.querySelector('.cart-view').hidden = false;
      cartModal.querySelector('.checkout-view').reset();
    });
  });

  window.addEventListener('storage', function (event) {
    if (event.key !== 'janma-cart') return;
    try {
      var updatedCart = event.newValue ? JSON.parse(event.newValue) : [];
      if (!Array.isArray(updatedCart) || updatedCart.some(function (item) {
        return !item || typeof item.name !== 'string' ||
          !Number.isFinite(item.price) || item.price <= 0 ||
          !Number.isInteger(item.quantity) || item.quantity <= 0;
      })) return;
      cart = updatedCart;
      renderCart();
    } catch (error) {
      storageWarning = 'Keranjang dari tab lain tidak bisa dibaca.';
      renderCart();
    }
  });

  renderCart();
});
