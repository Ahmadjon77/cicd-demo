const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── In-memory data (no DB needed) ───────────────────────────────────────────

const products = [
  { id: 1, name: "Premium Cotton Shirt", category: "Shirts", price: 12.50, stock: 1200, image: "👔" },
  { id: 2, name: "Slim Fit Trousers", category: "Trousers", price: 18.00, stock: 850, image: "👖" },
  { id: 3, name: "Women's Blouse", category: "Blouses", price: 10.75, stock: 2000, image: "👚" },
  { id: 4, name: "Denim Jacket", category: "Jackets", price: 35.00, stock: 400, image: "🧥" },
  { id: 5, name: "Formal Suit Set", category: "Suits", price: 89.00, stock: 200, image: "🤵" },
  { id: 6, name: "Summer Dress", category: "Dresses", price: 22.00, stock: 1500, image: "👗" },
  { id: 7, name: "Polo Shirt", category: "Shirts", price: 9.00, stock: 3000, image: "🎽" },
  { id: 8, name: "Cargo Pants", category: "Trousers", price: 20.00, stock: 700, image: "👖" },
  { id: 9, name: "Winter Coat", category: "Jackets", price: 65.00, stock: 300, image: "🧥" },
];

const users = [
  { id: 1, name: "Admin User", email: "admin@textileco.com", password: "admin123", role: "admin" },
  { id: 2, name: "Sales Manager", email: "sales@textileco.com", password: "sales123", role: "manager" },
];

const contacts = [];
const orders = [];

// ─── PRODUCTS API ─────────────────────────────────────────────────────────────

// GET all products
app.get('/api/products', (req, res) => {
  const { category, search } = req.query;
  let result = [...products];
  if (category) result = result.filter(p => p.category === category);
  if (search) result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  res.json({ success: true, count: result.length, products: result });
});

// GET single product
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product });
});

// GET categories
app.get('/api/categories', (req, res) => {
  const categories = [...new Set(products.map(p => p.category))];
  res.json({ success: true, categories });
});

// ─── AUTH API ─────────────────────────────────────────────────────────────────

// POST login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  res.json({
    success: true,
    message: 'Login successful',
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

// POST register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, company } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields required' });
  }
  if (users.find(u => u.email === email)) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }
  const newUser = { id: users.length + 1, name, email, password, company: company || '', role: 'client' };
  users.push(newUser);
  res.status(201).json({
    success: true,
    message: 'Registration successful',
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
  });
});

// ─── CONTACT API ──────────────────────────────────────────────────────────────

// POST contact form
app.post('/api/contact', (req, res) => {
  const { name, email, company, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email and message required' });
  }
  const contact = { id: contacts.length + 1, name, email, company: company || '', message, date: new Date().toISOString() };
  contacts.push(contact);
  res.status(201).json({ success: true, message: 'Message received! We will contact you soon.' });
});

// ─── STATS API (for dashboard feel) ──────────────────────────────────────────

app.get('/api/stats', (req, res) => {
  res.json({
    success: true,
    stats: {
      totalProducts: products.length,
      totalClients: users.length,
      totalContacts: contacts.length,
      categories: [...new Set(products.map(p => p.category))].length,
      uptime: process.uptime().toFixed(0) + 's'
    }
  });
});

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  // res.json({ status: 'ok', platform: 'Render Cloud', timestamp: new Date().toISOString() });
  res.json({ status: 'ok', platform: 'Render Cloud', version: '1.2.0', timestamp: new Date().toISOString() });
});

// ─── SERVE FRONTEND ───────────────────────────────────────────────────────────

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ TextileCo server running on port ${PORT} - CI/CD Active`);
});

// git init
// git add .
// git commit -m "initial commit"
// git branch -M main
// git remote add origin https://github.com/Ahmadjon77/cicd-demo.git
// git push -u origin main

// git add .
// git commit -m "ci: trigger pipeline"
// git push origin main
