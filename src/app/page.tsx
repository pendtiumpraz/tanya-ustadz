'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Category {
  id: string;
  name: string;
  description?: string;
}

interface Question {
  id: string;
  title: string;
  content: string;
  isAnonymous: boolean;
  author?: {
    name: string;
  };
  category: {
    name: string;
  };
  answer?: {
    content: string;
    ustadz: {
      name: string;
    };
  };
  createdAt: string;
}

export default function HomePage() {
  const { data: session } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [publicQuestions, setPublicQuestions] = useState<Question[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [questionTitle, setQuestionTitle] = useState('');
  const [questionContent, setQuestionContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isPublic, setIsPublic] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchCategories();
    fetchPublicQuestions();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchPublicQuestions = async () => {
    try {
      const res = await fetch('/api/questions/public');
      const data = await res.json();
      setPublicQuestions(data);
    } catch (err) {
      console.error('Error fetching questions:', err);
    }
  };

  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: questionTitle,
          content: questionContent,
          categoryId: selectedCategory,
          isAnonymous: session ? isAnonymous : true,
          visibility: isPublic ? 'PUBLIC' : 'PRIVATE',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengirim pertanyaan');
      }

      setSuccess('Pertanyaan berhasil dikirim! Ustadz akan segera menjawab.');
      setQuestionTitle('');
      setQuestionContent('');
      setSelectedCategory('');
      fetchPublicQuestions();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-800">Tanya Ustadz</h1>
              <p className="text-xl text-gray-600">Blitar Mengaji</p>
            </div>
            <nav className="flex space-x-4">
              {session ? (
                <>
                  <Link href="/dashboard" className="px-6 py-3 text-lg font-semibold text-green-600 hover:text-green-700">
                    Dashboard
                  </Link>
                  <Link href="/api/auth/signout" className="px-6 py-3 text-lg font-semibold text-gray-600 hover:text-gray-700">
                    Keluar
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="px-6 py-3 text-lg font-semibold text-green-600 hover:text-green-700">
                    Masuk
                  </Link>
                  <Link href="/register" className="px-6 py-3 text-lg font-semibold bg-green-600 text-white rounded-lg hover:bg-green-700">
                    Daftar
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Form Pertanyaan */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Ajukan Pertanyaan
            </h2>

            {!session && (
              <div className="bg-blue-50 text-blue-700 p-4 rounded-xl mb-6 text-lg">
                Anda bertanya sebagai Anonim. <Link href="/login" className="font-semibold underline">Masuk</Link> untuk menyimpan riwayat pertanyaan.
              </div>
            )}

            <form onSubmit={handleSubmitQuestion} className="space-y-6">
              {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl text-lg">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl text-lg">
                  {success}
                </div>
              )}

              <div>
                <label className="block text-xl font-semibold text-gray-700 mb-3">
                  Kategori Pertanyaan
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  required
                  className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none"
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xl font-semibold text-gray-700 mb-3">
                  Judul Pertanyaan
                </label>
                <input
                  type="text"
                  value={questionTitle}
                  onChange={(e) => setQuestionTitle(e.target.value)}
                  required
                  className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none"
                  placeholder="Ringkas pertanyaan Anda"
                />
              </div>

              <div>
                <label className="block text-xl font-semibold text-gray-700 mb-3">
                  Detail Pertanyaan
                </label>
                <textarea
                  value={questionContent}
                  onChange={(e) => setQuestionContent(e.target.value)}
                  required
                  rows={5}
                  className="w-full px-6 py-4 text-xl border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none"
                  placeholder="Jelaskan pertanyaan Anda secara detail"
                />
              </div>

              {session && (
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-5 h-5"
                    />
                    <span className="text-lg">Tanya sebagai Anonim</span>
                  </label>

                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                      className="w-5 h-5"
                    />
                    <span className="text-lg">Tampilkan untuk semua orang</span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-5 px-6 text-2xl font-bold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Mengirim...' : 'Kirim Pertanyaan'}
              </button>
            </form>
          </div>

          {/* Daftar Pertanyaan Publik */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Pertanyaan Terjawab
            </h2>

            <div className="space-y-6 max-h-[800px] overflow-y-auto">
              {publicQuestions.length === 0 ? (
                <p className="text-gray-500 text-lg">Belum ada pertanyaan publik.</p>
              ) : (
                publicQuestions.map((question) => (
                  <div key={question.id} className="border-2 border-gray-200 rounded-xl p-6">
                    <div className="mb-3">
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-sm font-semibold">
                        {question.category.name}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                      {question.title}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {question.content}
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      Oleh: {question.isAnonymous ? 'Anonim' : question.author?.name || 'Anonim'}
                    </p>
                    {question.answer && (
                      <div className="bg-green-50 rounded-lg p-4 mt-4">
                        <p className="text-sm font-semibold text-green-700 mb-2">
                          Dijawab oleh Ustadz {question.answer.ustadz.name}:
                        </p>
                        <p className="text-gray-700">
                          {question.answer.content}
                        </p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
