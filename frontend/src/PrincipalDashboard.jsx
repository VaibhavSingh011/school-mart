import { API_URL } from './config';
import React, { useEffect, useState } from 'react';
import { School, IndianRupee, ShoppingBag, LogOut, CheckCircle, Clock, Truck } from 'lucide-react';

export default function PrincipalDashboard({ school, onLogout }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/principal/${school.id}`)
      .then(res => res.json())
      .then(setData);
  }, [school.id]);

  if (!data) return <div className="p-10 text-center font-bold text-indigo-900">Loading School Portal...</div>;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="bg-indigo-950 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow">
        <div className="flex items-center gap-3">
          <div className="bg-amber-400 text-indigo-950 p-2 rounded-xl">
            <School className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg leading-tight">{data.school.name}</h1>
            <p className="text-xs text-indigo-200">Principal Portal • {data.school.principalName}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <p className="text-xs font-bold text-slate-500 uppercase">Total Student Orders</p>
            <div className="flex items-center justify-between mt-2">
              <h2 className="text-3xl font-extrabold text-slate-900">{data.orders.length}</h2>
              <ShoppingBag className="w-8 h-8 text-indigo-600 bg-indigo-50 p-1.5 rounded-xl" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <p className="text-xs font-bold text-slate-500 uppercase">Total School Orders Value</p>
            <div className="flex items-center justify-between mt-2">
              <h2 className="text-3xl font-extrabold text-slate-900">₹{data.totalSales}</h2>
              <IndianRupee className="w-8 h-8 text-blue-600 bg-blue-50 p-1.5 rounded-xl" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 rounded-2xl shadow-md">
            <p className="text-xs font-bold text-emerald-100 uppercase">
              Your School Profit ({data.school.commissionPercent}% Commission)
            </p>
            <div className="flex items-center justify-between mt-2">
              <h2 className="text-3xl font-extrabold">₹{data.totalCommission}</h2>
              <IndianRupee className="w-8 h-8 text-emerald-900 bg-amber-400 p-1.5 rounded-xl" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="font-extrabold text-base text-slate-900">Student Orders from Your School</h3>
            <p className="text-xs text-slate-500">Live record of books & stationery ordered by your students</p>
          </div>

          {data.orders.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-sm">No orders placed from this school yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Student Name</th>
                    <th className="p-3.5">Items Ordered</th>
                    <th className="p-3.5">Order Bill</th>
                    <th className="p-3.5">School Profit</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.orders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-bold text-indigo-700">{order.id}<div className="text-[10px] text-slate-400">{order.date}</div></td>
                      <td className="p-3.5 font-semibold text-slate-900">{order.studentName}</td>
                      <td className="p-3.5 text-slate-600 max-w-xs">{order.items}</td>
                      <td className="p-3.5 font-bold">₹{order.totalAmount}</td>
                      <td className="p-3.5 font-extrabold text-emerald-600">+ ₹{order.commissionAmount}</td>
                      <td className="p-3.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[11px] ${
                          order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                          order.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-700' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {order.status === 'Delivered' ? <CheckCircle className="w-3 h-3" /> :
                           order.status === 'Out for Delivery' ? <Truck className="w-3 h-3" /> :
                           <Clock className="w-3 h-3" />}
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
