const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const PRODUCTS = [
  {id:1,name:'Vintage Leather Bag',price:129.00,category:'Accessories',img:'images/bag.jpeg',desc:'Handcrafted leather bag for everyday use',trending:true},
  {id:2,name:'Noise-cancelling Headphones',price:199.00,category:'Electronics',img:'images/headphone.jpeg',desc:'Studio-quality sound with comfortable fit',trending:true},
  {id:3,name:'Running Sneakers',price:89.00,category:'Footwear',img:'images/shoes.jpeg',desc:'Lightweight and breathable running shoes'},
  {id:4,name:'Ceramic Mug Set',price:34.00,category:'Home',img:'images/mug.jpeg',desc:'Set of 4 artisan ceramic mugs'},
  {id:5,name:'Smart Fitness Watch',price:149.00,category:'Electronics',img:'images/smartwatch.jpg',desc:'Track workouts, heart rate, and sleep',trending:true},
  {id:6,name:'Classic Sunglasses',price:59.00,category:'Accessories',img:'images/sunglass.jpeg',desc:'UV400 protection with vintage frame'}
];

app.get('/products', (req, res) => res.json(PRODUCTS));
app.get('/products/:id', (req, res) => {
  const product = PRODUCTS.find(p => p.id === parseInt(req.params.id));
  product ? res.json(product) : res.status(404).json({error: 'Product not found'});
});

app.post('/orders', (req, res) => {
  res.json({orderId: Date.now(), status: 'confirmed', message: 'Order placed successfully'});
});

app.listen(3000, () => console.log('API server running on port 3000'));