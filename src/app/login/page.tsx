'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Email atau password salah');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError('Terjadi kesalahan, silakan coba lagi');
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
              Tanya Ustadz
            </h1>
            <p className="text-2xl text-gray-600">
              Blitar Mengaji
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="bg-red-50 text-red-700 p-5 rounded-xl text-lg">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xl font-semibold text-gray-700 mb-3">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                placeholder="Masukkan password"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-5 px-6 text-2xl font-bold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-lg text-gray-600">
              Belum punya akun?{' '}
              <Link href="/register" className="text-green-600 hover:text-green-700 font-semibold">
                Daftar Sekarang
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