'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  description?: string;
}

interface Stats {
  totalUsers: number;
  totalUstadz: number;
  totalQuestions: number;
  answeredQuestions: number;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [newUstadzEmail, setNewUstadzEmail] = useState('');
  const [newUstadzName, setNewUstadzName] = useState('');
  const [newUstadzPassword, setNewUstadzPassword] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'SUPERADMIN') {
      router.push('/dashboard');
      return;
    }
    fetchData();
  }, [session, status, router]);

  const fetchData = async () => {
    try {
      await Promise.all([
        fetchUsers(),
        fetchCategories(),
        fetchStats(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleCreateUstadz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/ustadz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: newUstadzEmail,
          name: newUstadzName,
          password: newUstadzPassword,
        }),
      });

      if (res.ok) {
        setNewUstadzEmail('');
        setNewUstadzName('');
        setNewUstadzPassword('');
        fetchUsers();
      }
    } catch (error) {
      console.error('Error creating ustadz:', error);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newCategoryName,
          description: newCategoryDescription,
        }),
      });

      if (res.ok) {
        setNewCategoryName('');
        setNewCategoryDescription('');
        fetchCategories();
      }
    } catch (error) {
      console.error('Error creating category:', error);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus user ini?')) return;
    
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error deleting user:', error);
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
                Admin Panel - Super Admin
              </h1>
              <p className="text-lg text-gray-600">
                Kelola aplikasi Tanya Ustadz
              </p>
            </div>
            <nav className="flex space-x-4">
              <Link href="/" className="px-4 py-2 text-lg font-semibold text-green-600 hover:text-green-700">
                Beranda
              </Link>
              <Link href="/dashboard" className="px-4 py-2 text-lg font-semibold text-blue-600 hover:text-blue-700">
                Dashboard
              </Link>
              <Link href="/api/auth/signout" className="px-4 py-2 text-lg font-semibold text-red-600 hover:text-red-700">
                Keluar
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Statistics */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-600">Total Users</h3>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalUsers}</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-600">Total Ustadz</h3>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.totalUstadz}</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-600">Total Pertanyaan</h3>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalQuestions}</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-600">Terjawab</h3>
              <p className="text-3xl font-bold text-purple-600 mt-2">{stats.answeredQuestions}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg">
          <div className="border-b">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('users')}
                className={`py-4 px-2 text-lg font-semibold border-b-4 ${
                  activeTab === 'users' 
                    ? 'border-green-600 text-green-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Users & Ustadz
              </button>
              <button
                onClick={() => setActiveTab('categories')}
                className={`py-4 px-2 text-lg font-semibold border-b-4 ${
                  activeTab === 'categories' 
                    ? 'border-green-600 text-green-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Kategori
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Users Tab */}
            {activeTab === 'users' && (
              <div>
                {/* Add Ustadz Form */}
                <div className="mb-8 p-6 bg-green-50 rounded-lg">
                  <h3 className="text-xl font-bold mb-4">Tambah Ustadz Baru</h3>
                  <form onSubmit={handleCreateUstadz} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                      type="text"
                      value={newUstadzName}
                      onChange={(e) => setNewUstadzName(e.target.value)}
                      placeholder="Nama Ustadz"
                      className="px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
                      required
                    />
                    <input
                      type="email"
                      value={newUstadzEmail}
                      onChange={(e) => setNewUstadzEmail(e.target.value)}
                      placeholder="Email"
                      className="px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
                      required
                    />
                    <input
                      type="password"
                      value={newUstadzPassword}
                      onChange={(e) => setNewUstadzPassword(e.target.value)}
                      placeholder="Password"
                      className="px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
                      required
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                    >
                      Tambah Ustadz
                    </button>
                  </form>
                </div>

                {/* Users List */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Nama</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Terdaftar</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">{user.name || '-'}</td>
                          <td className="py-3 px-4">{user.email}</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              user.role === 'SUPERADMIN' ? 'bg-red-100 text-red-700' :
                              user.role === 'USTADZ' ? 'bg-green-100 text-green-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {new Date(user.createdAt).toLocaleDateString('id-ID')}
                          </td>
                          <td className="py-3 px-4">
                            {user.role !== 'SUPERADMIN' && (
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="text-red-600 hover:text-red-800 font-semibold"
                              >
                                Hapus
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Categories Tab */}
            {activeTab === 'categories' && (
              <div>
                {/* Add Category Form */}
                <div className="mb-8 p-6 bg-blue-50 rounded-lg">
                  <h3 className="text-xl font-bold mb-4">Tambah Kategori Baru</h3>
                  <form onSubmit={handleCreateCategory} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Nama Kategori"
                      className="px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
                      required
                    />
                    <input
                      type="text"
                      value={newCategoryDescription}
                      onChange={(e) => setNewCategoryDescription(e.target.value)}
                      placeholder="Deskripsi (opsional)"
                      className="px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                    >
                      Tambah Kategori
                    </button>
                  </form>
                </div>

                {/* Categories List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((category) => (
                    <div key={category.id} className="border-2 border-gray-200 rounded-lg p-4">
                      <h4 className="text-lg font-bold text-gray-800">{category.name}</h4>
                      {category.description && (
                        <p className="text-gray-600 mt-2">{category.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}