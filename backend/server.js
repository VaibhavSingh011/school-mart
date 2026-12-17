const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'database.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

app.use('/uploads', express.static(UPLOAD_DIR));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage });

const readDB = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
const writeDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

// 1. Get all products & schools for Student Store
app.get('/api/store-data', (req, res) => {
  const db = readDB();
  const publicSchools = db.schools.map(s => ({ id: s.id, name: s.name }));
  res.json({ products: db.products, schools: publicSchools });
});

// 2. Place a new Student Order (COD or Online UPI)
app.post('/api/orders', (req, res) => {
  const db = readDB();
  const { studentName, phone, schoolName, address, items, totalAmount, paymentMethod } = req.body;
  const school = db.schools.find(s => s.name === schoolName);
  const commPercent = school ? school.commissionPercent : 0;
  const commissionAmount = Math.round((totalAmount * commPercent) / 100);

  const newOrder = {
    id: 'ORD-' + (1000 + db.orders.length + 1),
    studentName,
    phone,
    schoolName,
    address,
    items,
    totalAmount,
    commissionAmount,
    paymentMethod: paymentMethod || 'Cash on Delivery',
    status: 'Pending',
    date: new Date().toISOString().split('T')[0]
  };

  db.orders.unshift(newOrder);
  writeDB(db);
  res.json({ success: true, order: newOrder });
});
// 2B. Get Orders for a Specific Student (Order Tracking)
app.get('/api/student-orders/:phone', (req, res) => {
  const db = readDB();
  const myOrders = db.orders.filter(o => o.phone === req.params.phone);
  res.json(myOrders);
});


// 3. Upload Handwritten Book List
app.post('/api/upload-list', upload.single('bookList'), (req, res) => {
  const db = readDB();
  const entry = {
    id: 'LIST-' + Date.now(),
    studentPhone: req.body.phone || 'Not provided',
    schoolName: req.body.schoolName || 'General',
    fileUrl: `http://localhost:5000/uploads/${req.file.filename}`,
    fileName: req.file.originalname,
    date: new Date().toISOString().split('T')[0]
  };
  db.bookLists.unshift(entry);
  writeDB(db);
  res.json({ success: true, entry });
});
// 4A. Student Sign Up (Create Account)
app.post('/api/signup', (req, res) => {
  const db = readDB();
  if (!db.students) db.students = [];
  const { name, phone, schoolName, password } = req.body;

  if (db.students.find(s => s.phone === phone)) {
    return res.status(400).json({ success: false, message: 'Mobile number already registered. Please Login.' });
  }

  const newStudent = {
    id: 'STU-' + Date.now(),
    name,
    phone,
    schoolName,
    password
  };

  db.students.push(newStudent);
  writeDB(db);
  res.json({ success: true, role: 'student', student: newStudent });
});

// 4B. Unified Login (Student, School Principal, or Admin)
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  if (!db.students) db.students = [];

  // 1. Check Admin (Owner: Dev Singh)
  if (username === 'admin' && password === 'admin123') {
    return res.json({ success: true, role: 'admin', name: 'Dev Singh' });
  }

  // 2. Check School Principal
  const school = db.schools.find(s => s.username === username && s.password === password);
  if (school) {
    return res.json({ success: true, role: 'principal', school });
  }

  // 3. Check Student (Mobile Number as username)
  const student = db.students.find(s => s.phone === username && s.password === password);
  if (student) {
    return res.json({ success: true, role: 'student', student });
  }

  res.status(401).json({ success: false, message: 'Invalid Mobile/Username or Password' });
});


// 5. Principal Dashboard Data (Only their school's orders & commission)
app.get('/api/principal/:schoolId', (req, res) => {
  const db = readDB();
  const school = db.schools.find(s => s.id === req.params.schoolId);
  if (!school) return res.status(404).json({ message: 'School not found' });

  const schoolOrders = db.orders.filter(o => o.schoolName === school.name);
  const totalSales = schoolOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCommission = schoolOrders.reduce((sum, o) => sum + o.commissionAmount, 0);

  res.json({ school, orders: schoolOrders, totalSales, totalCommission });
});

// 6. Admin Dashboard Full Data
app.get('/api/admin/dashboard', (req, res) => {
  const db = readDB();
  res.json({
    orders: db.orders,
    schools: db.schools,
    products: db.products,
    bookLists: db.bookLists
  });
});

// 7. Admin: Update Order Status (Pending -> Out for Delivery -> Delivered)
app.patch('/api/admin/orders/:id', (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === req.params.id);
  if (order) {
    order.status = req.body.status;
    writeDB(db);
  }
  res.json({ success: true });
});

// 8. Admin: Add New Product (With Photo Upload)
app.post('/api/admin/products', upload.single('image'), (req, res) => {
  const db = readDB();
  const { name, category, studentClass, price, mrp, tag, desc } = req.body;
  const imgUrl = req.file
    ? `http://localhost:5000/uploads/${req.file.filename}`
    : 'https://placehold.co';

  const newProduct = {
    id: Date.now(),
    name,
    category,
    studentClass,
    price: Number(price),
    mrp: Number(mrp),
    rating: 4.9,
    reviews: 1,
    tag: tag || 'New Arrival',
    desc: desc || 'Genuine school stationery item.',
    img: imgUrl
  };

  db.products.unshift(newProduct);
  writeDB(db);
  res.json({ success: true, product: newProduct });
});

// 9. Admin: Delete Product
app.delete('/api/admin/products/:id', (req, res) => {
  const db = readDB();
  db.products = db.products.filter(p => p.id !== Number(req.params.id));
  writeDB(db);
  res.json({ success: true });
});

// 10. Admin: Add New School Partner
app.post('/api/admin/schools', (req, res) => {
  const db = readDB();
  const newSchool = {
    id: 'sch' + Date.now(),
    ...req.body,
    commissionPercent: Number(req.body.commissionPercent)
  };
  db.schools.push(newSchool);
  writeDB(db);
  res.json({ success: true, school: newSchool });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`School Mart Backend running on port ${PORT}`));
