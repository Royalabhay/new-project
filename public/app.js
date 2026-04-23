const productRoot = document.getElementById('products');
const template = document.getElementById('productCardTemplate');
const cartItems = document.getElementById('cartItems');
const itemCount = document.getElementById('itemCount');
const total = document.getElementById('total');
const search = document.getElementById('search');
const checkoutBtn = document.getElementById('checkoutBtn');

async function readJson(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Unexpected server error');
  }
  return data;
}

function renderProducts(products) {
  productRoot.innerHTML = '';
  if (!products.length) {
    productRoot.innerHTML = '<p>No products found.</p>';
    return;
  }

  for (const product of products) {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.product-card');
    const img = fragment.querySelector('img');
    const title = fragment.querySelector('h3');
    const desc = fragment.querySelector('.desc');
    const price = fragment.querySelector('.price');
    const addBtn = fragment.querySelector('button');

    img.src = product.image;
    img.alt = product.name;
    title.textContent = product.name;
    desc.textContent = product.description;
    price.textContent = `$${product.price.toFixed(2)}`;

    const handleAdd = () => addToCart(product.id);
    addBtn.addEventListener('click', handleAdd);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        handleAdd();
      }
    });

    productRoot.appendChild(fragment);
  }
}

function renderCart(cart) {
  cartItems.innerHTML = '';

  for (const item of cart.items) {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${item.name}</strong><br>Qty: ${item.quantity} · $${item.subtotal.toFixed(2)}`;
    cartItems.appendChild(li);
  }

  itemCount.textContent = String(cart.itemCount);
  total.textContent = cart.total.toFixed(2);
}

async function loadProducts(query = '') {
  const url = query ? `/api/products?q=${encodeURIComponent(query)}` : '/api/products';
  const products = await readJson(await fetch(url));
  renderProducts(products);
}

async function refreshCart() {
  const cart = await readJson(await fetch('/api/cart'));
  renderCart(cart);
}

async function addToCart(productId) {
  try {
    const cart = await readJson(
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: 1 })
      })
    );
    renderCart(cart);
  } catch (error) {
    alert(error.message);
  }
}

checkoutBtn.addEventListener('click', async () => {
  try {
    const receipt = await readJson(
      await fetch('/api/checkout', {
        method: 'POST'
      })
    );
    alert(`Order ${receipt.orderId} placed! Charged $${receipt.totalCharged.toFixed(2)}`);
    await refreshCart();
  } catch (error) {
    alert(error.message);
  }
});

let searchDebounce;
search.addEventListener('input', () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    loadProducts(search.value).catch((err) => alert(err.message));
  }, 200);
});

Promise.all([loadProducts(), refreshCart()]).catch((error) => {
  alert(error.message);
});
