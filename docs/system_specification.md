# 📘 CBT App: Detailed Program Specification

Dokumen ini berfungsi sebagai acuan teknis dan desain untuk pengembangan UI/UX Modern Aplikasi CBT.

---

## 🏗️ Core Architecture Overview

Aplikasi ini menggunakan model **Question Bank (Many-to-Many)**, di mana soal-soal tidak terkunci pada satu ujian tertentu, melainkan disimpan dalam bank global yang dapat digunakan berulang kali.

### 🥇 3-Level Scoring Hierarchy (Precedence Logic)
Sistem penilaian mengikuti urutan prioritas berikut:
1.  **Option Level**: Nilai unik tiap pilihan (Weighted/Psikotes).
2.  **Question Level**: Override skor khusus untuk soal tertentu (High-stakes).
3.  **Exam Level**: Skor default global untuk satu ujian (e.g., Benar +4, Salah -1).

---

## 👨‍🎓 Participant Flow (Peserta)

### 1. Authentication & Token Entry
- **Halaman**: `Login` & `TokenEntry`.
- **Flow**:
  - Siswa login menggunakan kredensial.
  - Memasukkan token ujian unik (e.g., `WEB123`).
  - Sistem memvalidasi token dan durasi ujian.
- **UI Note**: Minimalist input dengan animasi focus yang halus.

### 2. Exam Interface (The "Arena")
- **Halaman**: `ExamInterface`.
- **Features**:
  - **Auto-Shuffle**: Pertanyaan dan pilihan diacak secara unik per user.
  - **Real-time Persistence**: Jawaban disimpan otomatis ke database setiap kali diklik.
  - **Exam Timer**: Countdown yang sinkron dengan server.
  - **Navigation Map**: Grid nomor soal untuk melompat antar pertanyaan.
- **Anti-Cheat System**:
  - Deteksi tab switch (Visibility API).
  - Paksaan Fullscreen.
  - Blokir tombol shortcut (F12, Ctrl+C, dll).
- **UI Note**: Modern Card-based layout, glassmorphism sidebar, dan progress bar yang dinamis.

---

## 👨‍💼 Admin Flow (Administrator)

### 1. Admin Dashboard
- **Halaman**: `AdminDashboard`.
- **Features**:
  - Statistik ringkas (Jumlah ujian aktif, jumlah soal di bank).
  - List semua ujian dengan aksi Edit/Stats.
- **UI Note**: Dashboard dengan bento-grid style dan chart visualisasi sederhana.

### 2. Management Ujian & Bank Soal
- **Halaman**: `EditExam`.
- **Features**:
  - **Linked Questions**: Daftar soal yang saat ini terhubung ke ujian.
  - **Browse from Bank**: Modal pencarian soal global berdasarkan kategori (Math, Science, dll).
  - **Add New Question**: Form input soal baru dengan pilihan tipe: `Multiple Choice`, `Essay`, atau `Weighted`.
- **UI Note**: Clean tables, drag-and-drop support (future), dan modal yang "airy" (luas).

---

## 📑 Page Breakdown

### Student Side:
1.  **Dashboard**: Landing page setelah login.
2.  **Token Entry**: Input token dengan visual feedback "Valid/Invalid" yang elegan.
3.  **Exam Arena**: Fokus utama. Layout bersih (Distraction-free mode).

### Admin Side:
1.  **Main Dashboard**: Overview seluruh sistem.
2.  **Exam Editor**: Pusat kontrol durasi, token, dan scoring rules global.
3.  **Question Bank**: Perpustakaan soal global dengan filtering kategori yang kuat.
4.  **Result & Stats**: (Future) Analisis nilai peserta.

---

## 🎨 Creative Direction for Modern UI
- **Design System**: Menggunakan **shadcn/ui** dengan kustomisasi CSS Variables.
- **Color Palette**:
    - `Primary`: Deep Indigo atau Electric Blue.
    - `Background`: Sleek Dark Mode (Zinc-950) atau Soft Airy Light Mode.
- **Aesthetics**:
    - **Glassmorphism**: Gunakan `backdrop-blur` pada sidebar dan modal.
    -微micro-animations**: Transisi antar soal menggunakan slide-in/out yang smooth.
    - **Typography**: Font Sans-serif modern seperti `Inter` atau `Outfit`.
    - **Status Indicators**: Pulse animation untuk timer yang hampir habis.
