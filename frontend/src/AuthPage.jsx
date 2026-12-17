import { API_URL } from './config';
import React, { useState } from 'react';
import { BookOpen, User, Phone, Lock, School, ArrowRight, ShieldCheck } from 'lucide-react';

export default function AuthPage({ schools, onAuthSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', schoolName: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignup) {
        if (!form.schoolName) {
          setError('Please select your school or college');
          setLoading(false);
          return;
        }
        const res = await fetch(API_URL + '/api/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name,
            phone: form.username,
            schoolName: form.schoolName,
            password: form.password
          })
        });
        const data = await res.json();
        if (data.success) {
          onAuthSuccess(data);
        } else {
          setError(data.message || 'Registration failed');
        }
      } else {
        const res = await fetch(API_URL + '/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: form.username,
            password: form.password
          })
        });
        const data = await res.json();
        if (data.success) {
          onAuthSuccess(data);
        } else {
          setError(data.message || 'Invalid login details');
        }
      }
    } catch {
      setError('Server connection failed. Make sure backend is running.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl grid md:grid-cols-2">
        {/* Left Branding Side */}
        <div className="bg-indigo-950 text-white p-8 md:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="bg-amber-400 text-indigo-950 p-2 rounded-xl">
                <BookOpen className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                School<span className="text-amber-400">Mart</span>
              </h1>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold mt-8 leading-snug">
              Books, Registers & Stationery Delivered to Your Doorstep
            </h2>
            <p className="text-indigo-200 text-xs mt-3 leading-relaxed">
              Sign in to browse NCERT textbooks, Classmate notebooks, exam kits, and upload your school book list for fast home delivery in Kanpur.
            </p>
          </div>

          <div className="space-y-2.5 pt-8 text-xs text-indigo-200">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>100% Genuine Books & Stationery</span>
            </div>
            <p className="text-[11px] text-indigo-400">Customer Care: +91 6392046743</p>
          </div>
        </div>

        {/* Right Form Side */}
        <div className="p-8 md:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="text-2xl font-extrabold text-slate-900">
              {isSignup ? 'Create Student Account' : 'Welcome Back'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isSignup
                ? 'Register once to order books & stationery anytime'
                : 'Login with your Mobile Number or Partner ID'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isSignup && (
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Student Full Name"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-600"
                />
              </div>
            )}

            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                placeholder={isSignup ? 'Mobile Number (WhatsApp)' : 'Mobile Number or User ID'}
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-600"
              />
            </div>

            {isSignup && (
              <div className="relative">
                <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <select
                  required
                  value={form.schoolName}
                  onChange={e => setForm({ ...form, schoolName: e.target.value })}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-xs bg-white outline-none focus:border-indigo-600"
                >
                  <option value="">-- Select Your School / College --</option>
                  {schools.map(s => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                placeholder="Password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-indigo-600"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 font-bold bg-red-50 px-3 py-2 rounded-lg">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-950 hover:bg-indigo-900 text-amber-400 font-extrabold py-3 rounded-xl text-xs shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>{loading ? 'Please wait...' : isSignup ? 'Create Account & Enter Store' : 'Login to School Mart'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              {isSignup ? 'Already have an account?' : 'New student on School Mart?'}{' '}
              <button
                type="button"
                onClick={() => { setIsSignup(!isSignup); setError(''); }}
                className="text-indigo-700 font-extrabold hover:underline cursor-pointer"
              >
                {isSignup ? 'Login Here' : 'Create Student Account'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
