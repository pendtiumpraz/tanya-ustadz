# Tanya Ustadz - Blitar Mengaji

Platform tanya jawab seputar agama Islam dengan ustadz terpercaya untuk komunitas Blitar Mengaji.

## Fitur Utama

### Untuk Penanya (User)
- **Pertanyaan Anonim**: Dapat bertanya tanpa login
- **Pertanyaan Terdaftar**: Login untuk menyimpan riwayat pertanyaan
- **Privasi Fleksibel**: Pilih pertanyaan publik atau privat
- **Rate Limiting**: 1 pertanyaan per hari untuk user terdaftar
- **Kategori Pertanyaan**: Pertanyaan terorganisir berdasarkan kategori

### Untuk Ustadz
- **Dashboard Khusus**: Melihat pertanyaan yang belum terjawab
- **Jawaban Terstruktur**: Dapat menambahkan referensi (ayat, hadits, link)
- **Kategori Spesialisasi**: Menjawab pertanyaan sesuai keahlian

### Untuk Super Admin
- **Manajemen Ustadz**: Tambah dan kelola akun ustadz
- **Manajemen Kategori**: Tambah kategori pertanyaan
- **Statistik Lengkap**: Monitor aktivitas platform
- **Kontrol Penuh**: Lihat semua data penanya dan pertanyaan

## Teknologi

- **Framework**: Next.js 15 dengan App Router
- **Database**: PostgreSQL dengan Prisma ORM
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Instalasi

1. Clone repository
```bash
git clone https://github.com/pendtiumpraz/tanya-ustadz.git
cd tanya-ustadz
```

2. Install dependencies
```bash
npm install
```

3. Setup database
```bash
# Buat file .env dan sesuaikan DATABASE_URL
cp .env.example .env

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev
```

4. Setup environment variables
```env
DATABASE_URL="postgresql://user:password@localhost:5432/tanya_ustadz"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

5. Run development server
```bash
npm run dev
```

## Struktur Database

- **User**: Menyimpan data pengguna (user, ustadz, superadmin)
- **Category**: Kategori pertanyaan
- **Question**: Pertanyaan dari penanya
- **Answer**: Jawaban dari ustadz
- **RateLimit**: Pembatasan pertanyaan harian

## Akun Default

Untuk testing, buat akun superadmin manual dengan:
1. Register user biasa
2. Update role di database menjadi SUPERADMIN

## Keamanan

- Password di-hash dengan bcrypt
- Session management dengan NextAuth.js
- Role-based access control
- Rate limiting untuk mencegah spam

## UI/UX

- **Responsive Design**: Optimal di semua device
- **Large Components**: UI besar dan mudah dibaca
- **Clean Interface**: Fokus pada kemudahan penggunaan
- **Instant Feedback**: Loading states dan error handling

## Kontributor

- Email: pendtiumpraz@gmail.com
- GitHub: @pendtiumpraz

## License

Private - Hanya untuk komunitas Blitar Mengaji
