import { API_URL } from './config';
import React, { useState, useEffect } from 'react';
import {
  Search, ShoppingCart, BookOpen, FileText, Plus, Minus,
  Upload, CheckCircle, Truck, ShieldCheck, X, Sparkles,
  Phone, MapPin, Star, Headphones, MessageCircle,
  RotateCcw, Clock, LogOut
} from 'lucide-react';
import AuthPage from './AuthPage';
import AdminDashboard from './AdminDashboard';
import PrincipalDashboard from './PrincipalDashboard';

export default function App() {
  const [products, setProducts] = useState([]);
  const [schools, setSchools] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedClass, setSelectedClass] = useState('All Classes');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [myOrders, setMyOrders] = useState([]);

  // Book-list upload states
  const [listFile, setListFile] = useState(null);
  const [listUploaded, setListUploaded] = useState(false);

  // Auth & Role states ('auth' | 'store' | 'admin' | 'principal')
  const [viewMode, setViewMode] = useState('auth');
  const [currentStudent, setCurrentStudent] = useState(null);
  const [principalData, setPrincipalData] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const loadStoreData = () => {
    fetch(API_URL + '/api/store-data')
      .then(res => res.json())
      .then(data => {
        setProducts(data.products || []);
        setSchools(data.schools || []);
      })
      .catch(() => console.log('Backend not running'));
  };

  useEffect(() => { loadStoreData(); }, [viewMode]);
    const openMyOrders = async () => {
    setIsOrdersOpen(true);
    const res = await fetch(`${API_URL}/api/student-orders/${currentStudent.phone}`);
    const data = await res.json();
    setMyOrders(data);
  };

  const handleAuthSuccess = (data) => {
    if (data.role === 'admin') {
      setViewMode('admin');
    } else if (data.role === 'principal') {
      setPrincipalData(data.school);
      setViewMode('principal');
    } else if (data.role === 'student') {
      setCurrentStudent(data.student);
      setViewMode('store');
    }
  };

  const handleLogout = () => {
    setViewMode('auth');
    setCurrentStudent(null);
    setPrincipalData(null);
    setCart([]);
  };

  if (viewMode === 'auth') {
    return <AuthPage schools={schools} onAuthSuccess={handleAuthSuccess} />;
  }

  if (viewMode === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  if (viewMode === 'principal' && principalData) {
    return <PrincipalDashboard school={principalData} onLogout={handleLogout} />;
  }

  const categories = ['All', 'Books', 'Notebooks', 'Pens & Art', 'Combo Deals'];
  const classes = ['All Classes', 'Class 9', 'Class 10', 'College / B.Tech'];

  const filteredProducts = products.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesClass = selectedClass === 'All Classes' || item.studentClass === selectedClass || item.studentClass === 'All Classes';
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesClass && matchesSearch;
  });

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = subtotal >= 199 || subtotal === 0 ? 0 : 25;
  const totalAmount = subtotal + deliveryFee;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const submitOrderToBackend = async (payMode) => {
    const itemsSummary = cart.map(i => `${i.name} (x${i.qty})`).join(', ');
    await fetch(API_URL + '/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: currentStudent.name,
        phone: currentStudent.phone,
        schoolName: currentStudent.schoolName,
        address: deliveryAddress,
        items: itemsSummary,
        totalAmount,
        paymentMethod: payMode
      })
    });
    setIsPaymentModalOpen(false);
    setOrderPlaced(true);
    setCart([]);
  };

  const handleCheckout = (e, mode) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      alert('Please enter your delivery address.');
      return;
    }
    if (mode === 'Online') {
      setIsPaymentModalOpen(true);
    } else {
      submitOrderToBackend('Cash on Delivery');
    }
  };

  const handleBookListSubmit = async (e) => {
    e.preventDefault();
    if (!listFile) return;
    const formData = new FormData();
    formData.append('bookList', listFile);
    formData.append('phone', currentStudent.phone);
    formData.append('schoolName', currentStudent.schoolName);

    await fetch(API_URL + '/api/upload-list', { method: 'POST', body: formData });
    setListUploaded(true);
    setListFile(null);
  };
    return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col">
      {/* Top Customer Care Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
              <MapPin className="w-3.5 h-3.5" /> Delivering Across Kanpur (Same-Day Delivery)
            </span>
            <span className="hidden md:flex items-center gap-1.5 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-emerald-400" /> Order before 6 PM for Today's Delivery
            </span>
          </div>
          <div className="flex items-center gap-4 font-medium">
            <a href="tel:+916392046743" className="flex items-center gap-1 hover:text-amber-400 transition">
              <Headphones className="w-3.5 h-3.5 text-amber-400" /> Customer Care: +91 6392046743
            </a>
            <span className="text-slate-600">|</span>
            <a
              href="https://wa.me"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Support
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-indigo-950 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { setSelectedCategory('All'); setSelectedClass('All Classes'); setSearchQuery(''); }}>
            <div className="bg-amber-400 text-indigo-950 p-2 rounded-xl shadow">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight leading-none">
                School<span className="text-amber-400">Mart</span>
              </h1>
              <p className="text-[11px] text-indigo-200 mt-0.5">Kanpur Student Store</p>
            </div>
          </div>

          <div className="flex-1 max-w-xl flex items-center bg-white rounded-xl overflow-hidden shadow-inner">
            <input
              type="text"
              placeholder="Search NCERT books, Classmate copies, Trimax pens..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3.5 py-2 text-slate-900 text-sm outline-none"
            />
            <button className="bg-amber-400 hover:bg-amber-500 text-indigo-950 px-4 py-2.5 font-bold cursor-pointer">
              <Search className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-amber-400">Hi, {currentStudent?.name}</p>
              <p className="text-[10px] text-indigo-200 truncate max-w-[140px]">{currentStudent?.schoolName}</p>
            </div>
                        <button
              onClick={openMyOrders}
              className="flex items-center gap-1.5 bg-indigo-900 hover:bg-indigo-800 border border-indigo-700 px-3 py-2 rounded-xl text-xs font-bold text-amber-400 transition cursor-pointer"
            >
              <Truck className="w-4 h-4" />
              <span>My Orders</span>
            </button>

            <button
              onClick={() => { setIsCartOpen(true); setOrderPlaced(false); }}
              className="flex items-center gap-2 bg-indigo-900 hover:bg-indigo-800 border border-indigo-700 px-3.5 py-2 rounded-xl font-semibold text-sm transition cursor-pointer"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-amber-400" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2.5 bg-amber-400 text-indigo-950 text-[11px] font-extrabold w-5 h-5 flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-white hidden sm:inline">₹{subtotal}</span>
            </button>

            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 bg-indigo-900/70 hover:bg-red-600 rounded-xl text-indigo-200 hover:text-white transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Navbar */}
        <div className="bg-indigo-900/90 border-t border-indigo-800 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto text-xs">
            <span className="text-indigo-300 font-semibold whitespace-nowrap mr-1">Shop by Class:</span>
            {classes.map(cls => (
              <button
                key={cls}
                onClick={() => setSelectedClass(cls)}
                className={`px-3 py-1 rounded-lg font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedClass === cls ? 'bg-amber-400 text-indigo-950' : 'text-white hover:bg-indigo-800'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-amber-400/20 border border-amber-400/30 text-amber-300 text-xs font-bold px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> Free Doorstep Delivery Above ₹199
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold leading-tight">
              Books, Registers & Exam Essentials Delivered Home
            </h2>
            <p className="text-indigo-100 text-sm max-w-lg">
              Genuine NCERT textbooks, Classmate notebooks, and stationery delivered to your doorstep in Kanpur.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1 max-w-md text-xs">
              <div className="bg-white/10 p-2.5 rounded-xl flex items-center gap-2"><Truck className="w-4 h-4 text-amber-400 shrink-0" /><span>Same-Day Delivery</span></div>
              <div className="bg-white/10 p-2.5 rounded-xl flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" /><span>Pay on Delivery</span></div>
              <div className="bg-white/10 p-2.5 rounded-xl flex items-center gap-2"><RotateCcw className="w-4 h-4 text-amber-400 shrink-0" /><span>Easy Exchange</span></div>
            </div>
          </div>

          <form onSubmit={handleBookListSubmit} className="bg-white text-slate-800 p-5 rounded-2xl shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-indigo-600 font-bold text-xs uppercase"><FileText className="w-4 h-4" /> Quick Book-List Order</span>
              <span className="bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded">Fastest</span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900">Upload Your School Book List Photo</h3>
            <p className="text-xs text-slate-500">
              Ordering for <b>{currentStudent?.name}</b> ({currentStudent?.schoolName})
            </p>
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-indigo-300 bg-indigo-50/60 rounded-xl p-3.5 cursor-pointer text-xs font-bold text-indigo-950">
              <Upload className="w-4 h-4 text-indigo-600" />
              <span>{listFile ? listFile.name : 'Choose Photo / PDF of Book List'}</span>
              <input type="file" required className="hidden" onChange={e => setListFile(e.target.files[0])} />
            </label>
            <button type="submit" className="w-full bg-indigo-950 hover:bg-indigo-900 text-amber-400 font-extrabold py-2.5 rounded-xl text-xs cursor-pointer">
              Send Book List Now
            </button>
            {listUploaded && <p className="text-xs text-emerald-700 font-bold text-center">List uploaded! Our team will confirm your bill on WhatsApp.</p>}
          </form>
        </div>
      </section>
            {/* Main Store Grid */}
      <main className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat ? 'bg-indigo-950 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold text-slate-500">Showing {filteredProducts.length} products</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredProducts.map(product => {
            const inCart = cart.find(item => item.id === product.id);
            const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
            return (
              <div key={product.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col group">
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  <img src={product.img} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  <span className="absolute top-2.5 left-2.5 bg-indigo-950 text-amber-400 text-[11px] font-bold px-2.5 py-0.5 rounded-md shadow">{product.tag}</span>
                  <span className="absolute bottom-2 right-2 bg-white/90 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">{product.studentClass}</span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-indigo-600">{product.category}</span>
                      <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded">
                        {product.rating} <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-2">{product.name}</h3>
                    <p className="text-[11px] text-emerald-600 font-semibold mt-1">In Stock • Free Delivery eligible</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-extrabold text-slate-900">₹{product.price}</span>
                        <span className="text-xs text-slate-400 line-through">₹{product.mrp}</span>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-600">{discount}% OFF</span>
                    </div>
                    {inCart ? (
                      <div className="flex items-center gap-2 bg-amber-400 text-indigo-950 rounded-xl px-2.5 py-1.5 font-bold shadow-xs">
                        <button onClick={() => updateQty(product.id, -1)} className="hover:bg-amber-500 rounded p-0.5 cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="text-sm w-4 text-center">{inCart.qty}</span>
                        <button onClick={() => updateQty(product.id, 1)} className="hover:bg-amber-500 rounded p-0.5 cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                    ) : (
                      <button onClick={() => addToCart(product)} className="bg-amber-400 hover:bg-amber-500 text-indigo-950 text-xs font-extrabold px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer">
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Clean Footer (No Admin or Partner Links) */}
      <footer className="bg-slate-900 text-slate-300 mt-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-white">
              <BookOpen className="w-5 h-5 text-amber-400" />
              <span className="text-lg font-extrabold">School<span className="text-amber-400">Mart</span></span>
            </div>
            <p className="text-slate-400">Kanpur's trusted online book & stationery delivery store for students.</p>
          </div>
          <div className="space-y-1.5">
            <h4 className="text-white font-bold text-sm">Store Policies</h4>
            <p className="text-slate-400">Same-Day Doorstep Delivery in Kanpur</p>
            <p className="text-slate-400">Easy 3-Day Replacement on Damaged Books</p>
            <p className="text-slate-400">Cash on Delivery & UPI Accepted</p>
          </div>
          <div className="space-y-1.5">
            <h4 className="text-white font-bold text-sm">Customer Care</h4>
            <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-amber-400" /> +91 6392046743</p>
            <p className="flex items-center gap-2"><MessageCircle className="w-4 h-4 text-emerald-400" /> WhatsApp: +91 6392046743</p>
            <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-amber-400" /> Kanpur, Uttar Pradesh</p>
          </div>
        </div>
        <div className="bg-slate-950 py-3 text-center text-[11px] text-slate-500">© 2026 School Mart. All Rights Reserved.</div>
      </footer>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="p-4 bg-indigo-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-base">
                <ShoppingCart className="w-5 h-5 text-amber-400" />
                <span>Your Cart ({totalItems})</span>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="p-1 hover:bg-indigo-800 rounded-lg cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {orderPlaced ? (
                <div className="text-center py-12 space-y-3">
                  <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
                  <h3 className="text-xl font-extrabold text-slate-900">Order Confirmed!</h3>
                  <p className="text-sm text-slate-600">Thank you, <span className="font-bold">{currentStudent?.name}</span>! Your order will be delivered shortly.</p>
                  <button onClick={() => setIsCartOpen(false)} className="mt-4 bg-indigo-950 text-white px-6 py-2.5 rounded-xl font-semibold text-sm cursor-pointer">Continue Shopping</button>
                </div>
              ) : cart.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-semibold text-slate-600">Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {cart.map(item => (
                      <div key={item.id} className="flex items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border">
                        <div className="flex-1">
                          <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{item.name}</h4>
                          <p className="text-xs text-indigo-700 font-bold">₹{item.price} × {item.qty} = ₹{item.price * item.qty}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQty(item.id, -1)} className="p-1 bg-white border rounded cursor-pointer"><Minus className="w-3 h-3" /></button>
                          <span className="text-xs font-bold">{item.qty}</span>
                          <button onClick={() => updateQty(item.id, 1)} className="p-1 bg-white border rounded cursor-pointer"><Plus className="w-3 h-3" /></button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-amber-50 p-3.5 rounded-xl space-y-1.5 text-xs border border-amber-200">
                    <div className="flex justify-between"><span>Items Subtotal</span><span>₹{subtotal}</span></div>
                    <div className="flex justify-between"><span>Delivery Charge</span><span className="font-bold text-emerald-600">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span></div>
                    <div className="pt-1.5 border-t border-amber-200 flex justify-between font-extrabold text-sm text-slate-900"><span>Total Payable</span><span>₹{totalAmount}</span></div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border text-xs space-y-1">
                    <p className="font-bold text-slate-900">{currentStudent?.name} • {currentStudent?.phone}</p>
                    <p className="text-indigo-700 font-semibold">{currentStudent?.schoolName}</p>
                                      </div>

                  <textarea
                    required
                    rows="2"
                    placeholder="Enter Full Home / Hostel Delivery Address"
                    value={deliveryAddress}
                    onChange={e => setDeliveryAddress(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-xs"
                  />

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => handleCheckout(e, 'COD')}
                      className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-xl text-xs cursor-pointer"
                    >
                      Cash on Delivery
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleCheckout(e, 'Online')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-xl text-xs shadow cursor-pointer"
                    >
                      Pay Online (UPI) • ₹{totalAmount}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Real QR Payment Popup */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <span className="font-extrabold text-indigo-950 text-sm">School Mart UPI Pay</span>
              <button onClick={() => setIsPaymentModalOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Scan QR with PhonePe / GPay / Paytm</p>
            <div className="bg-slate-50 p-3 rounded-xl border inline-block">
              <img src="/qr.jpeg" alt="UPI QR Code" className="w-44 h-44 object-contain mx-auto" />
            </div>
            <p className="text-lg font-extrabold text-emerald-700">Amount: ₹{totalAmount}</p>
            <button
              onClick={() => submitOrderToBackend('Paid Online (UPI)')}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-xl text-xs shadow cursor-pointer"
            >
              I Have Completed Payment • Confirm Order
            </button>
          </div>
        </div>
      )}
            {isOrdersOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 bg-indigo-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Truck className="w-5 h-5 text-amber-400" />
                <span>Track Your Orders ({currentStudent?.name})</span>
              </div>
              <button onClick={() => setIsOrdersOpen(false)} className="p-1 hover:bg-indigo-800 rounded-lg cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-4">
              {myOrders.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  No orders placed yet. Order books or copies to track them live here!
                </div>
              ) : (
                myOrders.map(order => {
                  const step = order.status === 'Delivered' ? 3 : order.status === 'Out for Delivery' ? 2 : 1;
                  return (
                    <div key={order.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-indigo-900">{order.id} • {order.date}</span>
                        <span className="font-extrabold text-slate-900">₹{order.totalAmount} ({order.paymentMethod})</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">{order.items}</p>
                      <p className="text-[11px] text-slate-500">Address: {order.address}</p>

                      <div className="pt-2">
                        <div className="grid grid-cols-3 text-center text-[11px] font-bold mb-1.5">
                          <span className={step >= 1 ? 'text-emerald-600' : 'text-slate-400'}>1. Order Placed</span>
                          <span className={step >= 2 ? 'text-emerald-600' : 'text-slate-400'}>2. Out for Delivery</span>
                          <span className={step >= 3 ? 'text-emerald-600' : 'text-slate-400'}>3. Delivered</span>
                        </div>
                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden grid grid-cols-3 gap-0.5">
                          <div className={step >= 1 ? 'bg-emerald-500' : 'bg-transparent'} />
                          <div className={step >= 2 ? 'bg-emerald-500' : 'bg-transparent'} />
                          <div className={step >= 3 ? 'bg-emerald-500' : 'bg-transparent'} />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}



