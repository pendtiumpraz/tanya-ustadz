'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Question {
  id: string;
  title: string;
  content: string;
  status: string;
  visibility: string;
  isAnonymous: boolean;
  author?: {
    name: string;
    email: string;
  };
  category: {
    name: string;
  };
  answer?: {
    content: string;
    references?: string;
    ustadz: {
      name: string;
    };
  };
  createdAt: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [answerContent, setAnswerContent] = useState('');
  const [answerReferences, setAnswerReferences] = useState('');
  const [answeringId, setAnsweringId] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/login');
      return;
    }
    fetchQuestions();
  }, [session, status, router]);

  const fetchQuestions = async () => {
    try {
      const res = await fetch('/api/questions');
      const data = await res.json();
      setQuestions(data);
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (questionId: string) => {
    setAnsweringId(questionId);
    try {
      const res = await fetch(`/api/questions/${questionId}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: answerContent,
          references: answerReferences,
        }),
      });

      if (res.ok) {
        fetchQuestions();
        setAnswerContent('');
        setAnswerReferences('');
        setSelectedQuestion(null);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
    } finally {
      setAnsweringId(null);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Dashboard - {session?.user?.role === 'SUPERADMIN' ? 'Super Admin' : 
                           session?.user?.role === 'USTADZ' ? 'Ustadz' : 'User'}
              </h1>
              <p className="text-lg text-gray-600">
                Selamat datang, {session?.user?.name || session?.user?.email}
              </p>
            </div>
            <nav className="flex space-x-4">
              <Link href="/" className="px-4 py-2 text-lg font-semibold text-green-600 hover:text-green-700">
                Beranda
              </Link>
              {session?.user?.role === 'SUPERADMIN' && (
                <Link href="/admin" className="px-4 py-2 text-lg font-semibold text-blue-600 hover:text-blue-700">
                  Admin Panel
                </Link>
              )}
              <Link href="/api/auth/signout" className="px-4 py-2 text-lg font-semibold text-red-600 hover:text-red-700">
                Keluar
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Questions List */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-6">
            {session?.user?.role === 'USTADZ' ? 'Pertanyaan Menunggu Jawaban' :
             session?.user?.role === 'SUPERADMIN' ? 'Semua Pertanyaan' :
             'Pertanyaan Saya'}
          </h2>

          <div className="space-y-4">
            {questions.length === 0 ? (
              <p className="text-gray-500 text-lg">Tidak ada pertanyaan.</p>
            ) : (
              questions.map((question) => (
                <div key={question.id} className="border-2 border-gray-200 rounded-lg p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm font-semibold mr-2">
                        {question.category.name}
                      </span>
                      <span className={`px-3 py-1 rounded text-sm font-semibold ${
                        question.status === 'ANSWERED' ? 
                        'bg-green-100 text-green-700' : 
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {question.status === 'ANSWERED' ? 'Terjawab' : 'Menunggu'}
                      </span>
                      {question.visibility === 'PUBLIC' && (
                        <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded text-sm font-semibold ml-2">
                          Publik
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(question.createdAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {question.title}
                  </h3>
                  
                  <p className="text-gray-600 mb-3">
                    {question.content}
                  </p>

                  {session?.user?.role === 'SUPERADMIN' && !question.isAnonymous && (
                    <p className="text-sm text-gray-500 mb-3">
                      Penanya: {question.author?.name} ({question.author?.email})
                    </p>
                  )}

                  {question.answer ? (
                    <div className="bg-green-50 rounded-lg p-4 mt-4">
                      <p className="text-sm font-semibold text-green-700 mb-2">
                        Dijawab oleh Ustadz {question.answer.ustadz.name}:
                      </p>
                      <p className="text-gray-700 mb-2">
                        {question.answer.content}
                      </p>
                      {question.answer.references && (
                        <p className="text-sm text-gray-600 italic">
                          Referensi: {question.answer.references}
                        </p>
                      )}
                    </div>
                  ) : (
                    session?.user?.role === 'USTADZ' && (
                      <button
                        onClick={() => setSelectedQuestion(question)}
                        className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                      >
                        Jawab Pertanyaan
                      </button>
                    )
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Answer Modal */}
        {selectedQuestion && session?.user?.role === 'USTADZ' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-8 max-w-2xl w-full">
              <h3 className="text-2xl font-bold mb-4">Jawab Pertanyaan</h3>
              
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold mb-2">{selectedQuestion.title}</h4>
                <p className="text-gray-600">{selectedQuestion.content}</p>
              </div>

              <textarea
                value={answerContent}
                onChange={(e) => setAnswerContent(e.target.value)}
                placeholder="Tulis jawaban Anda..."
                className="w-full p-4 border-2 border-gray-300 rounded-lg mb-4 text-lg"
                rows={6}
                required
              />

              <textarea
                value={answerReferences}
                onChange={(e) => setAnswerReferences(e.target.value)}
                placeholder="Referensi (Ayat Al-Quran, Hadits, atau link) - Opsional"
                className="w-full p-4 border-2 border-gray-300 rounded-lg mb-4 text-lg"
                rows={2}
              />

              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => {
                    setSelectedQuestion(null);
                    setAnswerContent('');
                    setAnswerReferences('');
                  }}
                  className="px-6 py-3 text-gray-600 hover:text-gray-800 font-semibold"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleAnswer(selectedQuestion.id)}
                  disabled={!answerContent || answeringId === selectedQuestion.id}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold disabled:opacity-50"
                >
                  {answeringId === selectedQuestion.id ? 'Mengirim...' : 'Kirim Jawaban'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}