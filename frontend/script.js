// Minimal demo ecommerce front-end logic
(function(){
  const PRODUCTS = [
    {id:1,name:'Vintage Leather Bag',price:129.00,category:'Accessories',img:'images/bag.jpeg',fallback:'images/product-1.svg',desc:'Handcrafted leather bag for everyday use',trending:true},
    {id:2,name:'Noise-cancelling Headphones',price:199.00,category:'Electronics',img:'images/headphone.jpeg',fallback:'images/product-2.svg',desc:'Studio-quality sound with comfortable fit',trending:true},
    {id:3,name:'Running Sneakers',price:89.00,category:'Footwear',img:'images/shoes.jpeg',fallback:'images/product-3.svg',desc:'Lightweight and breathable running shoes'},
    {id:4,name:'Ceramic Mug Set',price:34.00,category:'Home',img:'images/mug.jpeg',fallback:'images/product-4.svg',desc:'Set of 4 artisan ceramic mugs'},
    {id:5,name:'Smart Fitness Watch',price:149.00,category:'Electronics',img:'images/smartwatch.jpg',fallback:'images/product-5.svg',desc:'Track workouts, heart rate, and sleep',trending:true},
    {id:6,name:'Classic Sunglasses',price:59.00,category:'Accessories',img:'images/sunglass.jpeg',fallback:'images/product-6.svg',desc:'UV400 protection with vintage frame'}
  ];

  function $(s){return document.querySelector(s)}
  function $all(s){return Array.from(document.querySelectorAll(s))}

  // Cart stored as {id:qty}
  function getCart(){return JSON.parse(localStorage.getItem('demo_cart')||'{}')}
  function saveCart(c){localStorage.setItem('demo_cart',JSON.stringify(c)); renderCartCount();}
  function addToCart(id,qty=1){const c=getCart();c[id]=(c[id]||0)+qty;saveCart(c)}
  function removeFromCart(id){const c=getCart();delete c[id];saveCart(c)}
  function setQty(id,q){const c=getCart();if(q>0)c[id]=q;else delete c[id];saveCart(c)}

  function renderCard(p){
    return `
      <div class="card">
        <a href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.name}" onerror="this.onerror=null;this.src='${p.fallback}'"></a>
        <h3>${p.name}</h3>
        <div class="price">$${p.price.toFixed(2)}</div>
        <p style="color:var(--muted);font-size:.9rem">${p.desc}</p>
        <div style="margin-top:.5rem"><a class="btn" href="product.html?id=${p.id}">View</a>
          <a class="btn" style="background:#2e7d32;margin-left:.5rem" href="#" data-add="${p.id}">Add</a></div>
      </div>
    `
  }

  function renderGrid(target, products){
    const el = document.getElementById(target);
    if(!el) return;
    el.innerHTML = products.map(renderCard).join('');
    el.querySelectorAll('[data-add]').forEach(btn=>{
      btn.addEventListener('click',e=>{e.preventDefault();addToCart(btn.dataset.add|0);alert('Added to cart');});
    })
  }

  function renderHome(){renderGrid('products-grid', PRODUCTS.slice(0,6))}
  function renderTrending(){renderGrid('products-grid', PRODUCTS.filter(p=>p.trending))}

  function getProductById(id){return PRODUCTS.find(p=>p.id===id)}
  function renderProductDetail(){
    const params = new URLSearchParams(location.search); const id=Number(params.get('id'));
    const p = getProductById(id);
    const el = document.getElementById('product-detail');
    if(!p){el.innerHTML='<p>Product not found</p>';return}
    el.innerHTML = `
      <div><img src="${p.img}" alt="${p.name}" onerror="this.onerror=null;this.src='${p.fallback}'"></div>
      <div>
        <h1>${p.name}</h1>
        <div class="price">$${p.price.toFixed(2)}</div>
        <p>${p.desc}</p>
        <div style="margin-top:1rem">
          <button id="add-cart" class="btn">Add to Cart</button>
          <a class="btn" href="cart.html" style="background:#555;margin-left:.5rem">View Cart</a>
        </div>
      </div>
    `;
    $('#add-cart').addEventListener('click',()=>{addToCart(p.id);alert('Added to cart')});
  }

  function renderCategories(){
    const cats = Array.from(new Set(PRODUCTS.map(p=>p.category)));
    const el = document.getElementById('categories'); if(!el) return;
    el.innerHTML = cats.map(c=>`<div class="category-pill" data-cat="${c}">${c}</div>`).join('');
    el.querySelectorAll('[data-cat]').forEach(node=>node.addEventListener('click',()=>{
      const cat=node.dataset.cat; renderGrid('products-grid', PRODUCTS.filter(p=>p.category===cat));
    }))
  }

  function renderCartPage(){
    const container = document.getElementById('cart-container'); if(!container) return;
    const cart = getCart(); const ids = Object.keys(cart).map(Number);
    if(ids.length===0){container.innerHTML='<p>Your cart is empty.</p>';return}
    const rows = ids.map(id=>{const p=getProductById(id); return `
      <div class="cart-item">
        <img src="${p.img}" onerror="this.onerror=null;this.src='${p.fallback}'">
        <div style="flex:1">
          <div><strong>${p.name}</strong></div>
          <div class="price">$${p.price.toFixed(2)}</div>
          <div style="margin-top:.5rem">Qty: <input type="number" min="1" value="${cart[id]}" data-qty="${id}" style="width:60px"></div>
        </div>
        <div><button data-remove="${id}" class="btn" style="background:#b71c1c">Remove</button></div>
      </div>
    `}).join('');
    container.innerHTML = rows;
    container.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{removeFromCart(b.dataset.remove|0);renderCartPage()}));
    container.querySelectorAll('[data-qty]').forEach(inp=>inp.addEventListener('change',()=>{setQty(Number(inp.dataset.qty), Number(inp.value));renderCartPage()}));
  }

  function renderOrderSummary(){
    const el = document.getElementById('order-summary'); if(!el) return;
    const cart = getCart(); const ids = Object.keys(cart).map(Number);
    if(ids.length===0){el.innerHTML='<p>No items in order.</p>';return}
    let total=0; const lines = ids.map(id=>{const p=getProductById(id); const q=cart[id]; total+=p.price*q; return `<div>${p.name} × ${q} — <strong>$${(p.price*q).toFixed(2)}</strong></div>`}).join('');
    el.innerHTML = `<div>${lines}<hr><div><strong>Total: $${total.toFixed(2)}</strong></div></div>`;
  }

  function renderCartCount(){const el=document.getElementById('cart-count'); if(!el) return; const cart=getCart(); const count=Object.values(cart).reduce((s,n)=>s+n,0); el.textContent=count}

  // Checkout handling
  function attachCheckout(){const form=$('#checkout-form'); if(!form) return; form.addEventListener('submit',e=>{e.preventDefault(); localStorage.removeItem('demo_cart'); $('#order-result').innerHTML='<strong>Thanks — order placed!</strong>'; renderCartCount()})}

  // Router-like init
  function init(){renderCartCount(); const path = location.pathname.split('/').pop(); if(path===''||path==='index.html'||path==='home') renderHome(); if(path==='trending.html'||path==='trending') renderTrending(); if(path==='product.html'||path==='product') renderProductDetail(); if(path==='category.html'||path==='category'){renderCategories(); renderGrid('products-grid', PRODUCTS)} if(path==='cart.html'||path==='cart') renderCartPage(); if(path==='checkout.html'||path==='checkout'){renderOrderSummary(); attachCheckout()}}

  document.addEventListener('DOMContentLoaded', init);
  window.addToCart = addToCart; // debug
})();