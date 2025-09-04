'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Password tidak cocok');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Terjadi kesalahan');
      }

      router.push('/login?registered=true');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-green-50 to-green-100">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-2xl p-12">
          <div className="text-center mb-10">
            <h1 className="text-5xl font-bold text-gray-800 mb-4">
              Daftar Akun
            </h1>
            <p className="text-2xl text-gray-600">
              Bergabung dengan Blitar Mengaji
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-700 p-5 rounded-xl text-lg">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-3">
                Nama Lengkap
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                placeholder="Masukkan nama lengkap"
              />
            </div>

            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-3">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                placeholder="nama@email.com"
              />
            </div>

            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-3">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                placeholder="Minimal 6 karakter"
              />
            </div>

            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-3">
                Konfirmasi Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                placeholder="Masukkan ulang password"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-5 px-6 text-2xl font-bold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Mendaftarkan...' : 'Daftar'}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-lg text-gray-600">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-green-600 hover:text-green-700 font-semibold">
                Masuk
              </Link>
            </p>
            <p className="text-lg text-gray-600 mt-4">
              Atau{' '}
              <Link href="/" className="text-green-600 hover:text-green-700 font-semibold">
                Tanya sebagai Anonim
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}