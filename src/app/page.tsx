'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { LogOut, ShieldCheck, Store, User, Wallet } from 'lucide-react';

interface Profile {
  id: string;
  store_id: string;
  role: 'owner' | 'cashier';
  full_name: string;
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tgUser, setTgUser] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).Telegram?.WebApp) {
      const tg = (window as any).Telegram.WebApp;
      tg.ready();
      tg.expand();
      if (tg.initDataUnsafe?.user?.first_name) {
        setTgUser(tg.initDataUnsafe.user.first_name);
      }
    }
    checkSession();
  }, []);

  async function checkSession() {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await loadProfile(session.user.id);
    } else {
      setProfile(null);
    }
    setLoading(false);
  }

  async function loadProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      setError('Profil topilmadi: ' + error.message);
      setProfile(null);
    } else {
      setProfile(data as Profile);
      setError('');
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError('Email yoki parol noto‘g‘ri!');
      setLoading(false);
      return;
    }

    if (data.user) {
      await loadProfile(data.user.id);
    }
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setProfile(null);
    setEmail('');
    setPassword('');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-600 font-medium animate-pulse">Yuklanmoqda...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-emerald-50 to-slate-100">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 border border-slate-100">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mb-3 shadow-md">
              <Wallet className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">NASIYA CONTROL</h1>
            <p className="text-sm text-slate-500 mt-1">
              {tgUser ? Salom, ${tgUser}! : ''}Tizimga kiring
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@nasiya.uz"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Parol</label>
              <input

type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 text-red-600 text-sm font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition shadow-sm"
            >
              Kirish
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 max-w-2xl mx-auto">
      <header className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">NASIYA CONTROL</h2>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <User className="w-3 h-3" /> {profile.full_name}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
          title="Chiqish"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-4">
        <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-2">
          <ShieldCheck className="w-5 h-5" />
          <span>Tizimga muvaffaqiyatli kirdingiz!</span>
        </div>
        <p className="text-sm text-slate-600">
          Sizning rolingiz:{' '}
          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-emerald-100 text-emerald-800">
            {profile.role === 'owner' ? 'Do‘kon egasi (Owner)' : 'Kassir (Cashier)'}
          </span>
        </p>
        <p className="text-xs text-slate-400 mt-2">
          Do‘kon ID: {profile.store_id}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-500">Mijozlar</p>
          <p className="text-xl font-bold text-slate-900 mt-1">Tez orada</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs text-slate-500">Faol nasiyalar</p>
          <p className="text-xl font-bold text-slate-900 mt-1">Tez orada</p>
        </div>
      </div>
    </div>
  );
}
