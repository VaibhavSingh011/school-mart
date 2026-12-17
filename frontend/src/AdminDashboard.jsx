import { API_URL } from './config';
import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Package, School, FileText, LogOut, Plus,
  Trash2, IndianRupee, ShoppingBag, ExternalLink, Upload
} from 'lucide-react';

export default function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState('orders');
  const [data, setData] = useState({ orders: [], schools: [], products: [], bookLists: [] });
  const [newProd, setNewProd] = useState({ name: '', category: 'Books', studentClass: 'All Classes', price: '', mrp: '', tag: 'New Arrival', desc: '' });
  const [prodImg, setProdImg] = useState(null);
  const [newSchool, setNewSchool] = useState({ name: '', principalName: '', username: '', password: '', commissionPercent: 10 });

  const loadData = () => {
    fetch(API_URL + '/api/admin/dashboard')
      .then(res => res.json())
      .then(setData);
  };

  useEffect(() => { loadData(); }, []);

  const updateOrderStatus = async (id, status) => {
    await fetch(`${API_URL}/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    loadData();
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(newProd).forEach(key => formData.append(key, newProd[key]));
    if (prodImg) formData.append('image', prodImg);

    await fetch(API_URL + '/api/admin/products', { method: 'POST', body: formData });
    setNewProd({ name: '', category: 'Books', studentClass: 'All Classes', price: '', mrp: '', tag: 'New Arrival', desc: '' });
    setProdImg(null);
    loadData();
    alert('Product Added to School Mart!');
  };

  const deleteProduct = async (id) => {
    await fetch(`${API_URL}/api/admin/products/${id}`, { method: 'DELETE' });
    loadData();
  };

  const handleAddSchool = async (e) => {
    e.preventDefault();
    await fetch(API_URL + '/api/admin/schools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSchool)
    });
    setNewSchool({ name: '', principalName: '', username: '', password: '', commissionPercent: 10 });
    loadData();
    alert('School Partner & Principal Login Created!');
  };

  const totalRevenue = data.orders.reduce((s, o) => s + o.totalAmount, 0);
  const totalCommission = data.orders.reduce((s, o) => s + o.commissionAmount, 0);
  const netProfit = totalRevenue - totalCommission;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow">
        <div className="flex items-center gap-3">
          <div className="bg-amber-400 text-slate-950 p-2 rounded-xl">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg leading-tight">School Mart • Admin Control Room</h1>
            <p className="text-xs text-slate-300">Owner: Dev Singh • Support: +91 6392046743</p>
          </div>
        </div>
        <button onClick={onLogout} className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500">Total Orders</p>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">{data.orders.length}</h2>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500">Total Sales</p>
            <h2 className="text-2xl font-extrabold text-indigo-700 mt-1">₹{totalRevenue}</h2>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500">Schools Commission</p>
            <h2 className="text-2xl font-extrabold text-amber-600 mt-1">₹{totalCommission}</h2>
          </div>
          <div className="bg-emerald-600 text-white p-5 rounded-2xl shadow">
            <p className="text-xs font-bold text-emerald-100">Your Net Amount</p>
            <h2 className="text-2xl font-extrabold mt-1">₹{netProfit}</h2>
          </div>
        </div>
                {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'orders', label: `All Orders (${data.orders.length})`, icon: ShoppingBag },
            { id: 'products', label: `Manage Products (${data.products.length})`, icon: Package },
            { id: 'schools', label: `School Partners (${data.schools.length})`, icon: School },
            { id: 'lists', label: `Uploaded Book Lists (${data.bookLists.length})`, icon: FileText },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                tab === t.id ? 'bg-slate-900 text-amber-400 shadow' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ORDERS MANAGEMENT */}
        {tab === 'orders' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Order ID / Date</th>
                  <th className="p-3.5">Student & Phone</th>
                  <th className="p-3.5">School Name</th>
                  <th className="p-3.5">Items & Address</th>
                  <th className="p-3.5">Bill / Comm.</th>
                  <th className="p-3.5">Delivery Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.orders.map(o => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="p-3.5 font-bold text-indigo-700">{o.id}<div className="text-[10px] text-slate-400">{o.date}</div></td>
                    <td className="p-3.5 font-bold text-slate-900">{o.studentName}<div className="text-slate-500 font-normal">{o.phone}</div></td>
                    <td className="p-3.5 font-semibold text-indigo-950">{o.schoolName}</td>
                    <td className="p-3.5 max-w-xs"><div className="font-semibold text-slate-800">{o.items}</div><div className="text-[11px] text-slate-500 mt-0.5">{o.address}</div></td>
                    <td className="p-3.5 font-extrabold">₹{o.totalAmount}<div className="text-[11px] text-amber-600">Comm: ₹{o.commissionAmount}</div></td>
                    <td className="p-3.5">
                      <select
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                        className="border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-xs bg-white cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* TAB 2: MANAGE PRODUCTS */}
        {tab === 'products' && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={handleAddProduct} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h3 className="font-extrabold text-sm text-slate-900">Add New Book / Stationery</h3>
              <input type="text" required placeholder="Product Name" value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <select value={newProd.category} onChange={e => setNewProd({ ...newProd, category: e.target.value })} className="px-3 py-2 border rounded-xl text-xs bg-white">
                  <option value="Books">Books</option>
                  <option value="Notebooks">Notebooks</option>
                  <option value="Pens & Art">Pens & Art</option>
                  <option value="Combo Deals">Combo Deals</option>
                </select>
                <select value={newProd.studentClass} onChange={e => setNewProd({ ...newProd, studentClass: e.target.value })} className="px-3 py-2 border rounded-xl text-xs bg-white">
                  <option value="All Classes">All Classes</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                  <option value="College / B.Tech">College / B.Tech</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" required placeholder="Sale Price (₹)" value={newProd.price} onChange={e => setNewProd({ ...newProd, price: e.target.value })} className="px-3 py-2 border rounded-xl text-xs" />
                <input type="number" required placeholder="MRP (₹)" value={newProd.mrp} onChange={e => setNewProd({ ...newProd, mrp: e.target.value })} className="px-3 py-2 border rounded-xl text-xs" />
              </div>
              <input type="text" placeholder="Badge Tag (e.g. Bestseller)" value={newProd.tag} onChange={e => setNewProd({ ...newProd, tag: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-xs" />
              <textarea rows="2" placeholder="Short Description" value={newProd.desc} onChange={e => setNewProd({ ...newProd, desc: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-xs" />
              <label className="flex items-center gap-2 border border-dashed border-slate-300 p-2.5 rounded-xl text-xs cursor-pointer hover:bg-slate-50">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>{prodImg ? prodImg.name : 'Upload Real Product Photo'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={e => setProdImg(e.target.files[0])} />
              </label>
              <button type="submit" className="w-full bg-indigo-950 text-amber-400 font-extrabold py-2.5 rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1">
                <Plus className="w-4 h-4" /> Add Product to Store
              </button>
            </form>

            <div className="md:col-span-2 grid sm:grid-cols-2 gap-4">
              {data.products.map(p => (
                <div key={p.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 flex items-center gap-3">
                  <img src={p.img} alt={p.name} className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-slate-900 truncate">{p.name}</h4>
                    <p className="text-[11px] text-slate-500">{p.category} • ₹{p.price}</p>
                  </div>
                  <button onClick={() => deleteProduct(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SCHOOL PARTNERS */}
        {tab === 'schools' && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={handleAddSchool} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
              <h3 className="font-extrabold text-sm text-slate-900">Add New Partner School</h3>
              <input type="text" required placeholder="School Full Name" value={newSchool.name} onChange={e => setNewSchool({ ...newSchool, name: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-xs" />
              <input type="text" required placeholder="Principal Name" value={newSchool.principalName} onChange={e => setNewSchool({ ...newSchool, principalName: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required placeholder="Login Username" value={newSchool.username} onChange={e => setNewSchool({ ...newSchool, username: e.target.value })} className="px-3 py-2 border rounded-xl text-xs" />
                <input type="text" required placeholder="Password" value={newSchool.password} onChange={e => setNewSchool({ ...newSchool, password: e.target.value })} className="px-3 py-2 border rounded-xl text-xs" />
              </div>
              <input type="number" required placeholder="School Commission (%)" value={newSchool.commissionPercent} onChange={e => setNewSchool({ ...newSchool, commissionPercent: e.target.value })} className="w-full px-3 py-2 border rounded-xl text-xs" />
              <button type="submit" className="w-full bg-indigo-950 text-amber-400 font-extrabold py-2.5 rounded-xl text-xs cursor-pointer">
                + Create School Portal
              </button>
            </form>

            <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-bold text-slate-600 border-b">
                  <tr>
                    <th className="p-3.5">School Name</th>
                    <th className="p-3.5">Principal</th>
                    <th className="p-3.5">Login ID / Pass</th>
                    <th className="p-3.5">Commission</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.schools.map(s => (
                    <tr key={s.id}>
                      <td className="p-3.5 font-bold text-slate-900">{s.name}</td>
                      <td className="p-3.5">{s.principalName}</td>
                      <td className="p-3.5 font-mono text-indigo-700">{s.username} / {s.password}</td>
                      <td className="p-3.5 font-extrabold text-emerald-600">{s.commissionPercent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: BOOK LISTS */}
        {tab === 'lists' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="font-extrabold text-sm text-slate-900 mb-4">Uploaded Student Book Lists</h3>
            {data.bookLists.length === 0 ? (
              <p className="text-xs text-slate-400">No handwritten book lists uploaded yet.</p>
            ) : (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                {data.bookLists.map(item => (
                  <div key={item.id} className="p-4 border rounded-xl bg-slate-50 space-y-2 text-xs">
                    <p className="font-bold text-slate-900">{item.fileName}</p>
                    <p className="text-slate-600">School: {item.schoolName}</p>
                    <p className="text-slate-600">Phone: {item.studentPhone}</p>
                    <a href={item.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-indigo-600 font-bold underline">
                      View Uploaded File <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

