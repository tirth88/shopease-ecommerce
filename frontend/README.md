# ShopEase — Demo Frontend

Lightweight static demo of an ecommerce site with multiple pages: Home, Product, Trending, Category, Cart, Checkout.

To run:

1. Open `frontend/index.html` in your browser, or run a simple static server from the `frontend` folder:

```powershell
cd "e:\Downloads\blue-green deploy\frontend"
python -m http.server 8000
# then open http://localhost:8000
```

Additional files

- `checkout.html` — alternate checkout page with a selectable gateway mode (Mock or Stripe). Use `gateway.js` for optional Stripe tokenization.
- `gateway.js` — script that will dynamically load Stripe.js when a publishable key is provided and will tokenize card data (test mode) or fall back to mock processing.

Product images

- Place the actual product images into the `frontend/images` folder with these filenames:
	- `bag.jpg` (Vintage Leather Bag)
	- `headphones.jpg` (Noise-cancelling Headphones)
	- `sneakers.jpg` (Running Sneakers)
	- `mugs.jpg` (Ceramic Mug Set)
	- `watch.jpg` (Smart Fitness Watch)
	- `sunglasses.jpg` (Classic Sunglasses)

If any image is missing, the app will fall back to a simple SVG placeholder inside `images/product-*.svg`.

Stripe notes

- If you choose `Stripe` mode in `checkout.html`, enter a Stripe publishable test key (starts with `pk_test_`) to enable tokenization. This will only create a token using Stripe's test environment — no actual charge will be created without a server-side step.

Security

- Never add secret keys to frontend code. Only use publishable keys on the client and perform actual charges on a secure server.


2. Browse pages and try adding items to cart. Cart uses `localStorage`.
