# Spesifikasi Teknologi (Tech Stack)

Untuk aplikasi yang membutuhkan sinkronisasi waktu dan keamanan tinggi, disarankan menggunakan stack teknologi yang modern dan cepat.

*   **Frontend (Antarmuka Pengguna):** React.js atau Vue.js. Keduanya sangat baik untuk membuat Single Page Application (SPA) sehingga transisi antar soal terasa cepat tanpa perlu reload halaman (menghindari kecurangan dan beban server).
*   **Backend (Server & Logika):** Node.js (Express/NestJS) atau PHP (Laravel). Laravel sangat populer untuk aplikasi CBT, namun Node.js lebih unggul jika Anda ingin menambahkan fitur real-time (seperti live monitoring peserta via WebSockets).
*   **Database:** PostgreSQL atau MySQL. Sangat tangguh untuk menangani relasi data yang kompleks (Soal, Jawaban, Sesi Ujian, User).
*   **Caching (Opsional tapi direkomendasikan):** Redis. Digunakan untuk menyimpan sisa waktu (timer) dan sesi token agar performa server tetap ringan saat banyak user ujian bersamaan.

# Spesifikasi Teknis: Fitur Utama

Berikut adalah cara kerja teknis dari fitur-fitur yang Anda minta:

## A. Token Masuk Ujian
*   **Logika:** Admin men-generate 5-6 karakter alfanumerik acak untuk sebuah jadwal ujian. Token ini memiliki masa aktif (misalnya hanya valid selama 15 menit pertama ujian).
*   **Keamanan:** Sistem memvalidasi kombinasi ID Ujian, ID User, dan Token. Jika valid, sistem membuatkan *Exam Session* di database.

## B. Timer (Waktu Ujian)
*   **Logika Backend (Aman):** Saat user memasukkan token, server mencatat `start_time` dan `end_time` di database. Sisa waktu dihitung di server, bukan di browser user.
*   **Logika Frontend (UI):** Browser hanya bertugas menampilkan countdown visual (jam mundur). Jika user merefresh halaman, frontend akan "bertanya" kembali ke server sisa waktunya.
*   **Auto-Submit:** Jika waktu server sudah habis, API tidak akan menerima jawaban lagi, dan frontend otomatis melakukan *force submit*.

## C. Sistem Anti-Cheat
Sistem ini mengandalkan Browser API menggunakan JavaScript:

*   **Tab Switching Detection:** Menggunakan *Page Visibility API*. Jika user pindah tab atau membuka aplikasi lain, ujian akan otomatis pause, memberi peringatan, atau langsung menghentikan ujian (bisa diatur).
*   **Disable Copy-Paste & Klik Kanan:** Mematikan event `contextmenu`, `copy`, `paste`, dan `cut` via JavaScript.
*   **Disable Keyboard Shortcuts:** Memblokir kombinasi tombol seperti `Ctrl+C`, `Ctrl+V`, `Alt+Tab`, `F12` (Developer Tools), dan `Ctrl+U` (View Source).
*   **Fullscreen Mode:** Memaksa user masuk ke mode fullscreen (`Element.requestFullscreen()`). Jika mereka keluar dari fullscreen, sistem akan mencatat pelanggaran.

## D. Pengacakan Soal dan Jawaban (Unik per User)
Ini adalah bagian yang paling krusial. Agar user tidak bisa bekerja sama (misal: "Eh nomor 1 jawabannya apa?"), kita harus mengacak urutan.

*   **Pengacakan Soal:** Saat user berhasil masuk ujian, backend mengambil kumpulan soal dari bank soal, mengacak urutannya menggunakan algoritma (seperti Fisher-Yates Shuffle), lalu menyimpan urutan khusus untuk user tersebut di tabel `exam_sessions`. Jika user refresh halaman, urutannya tidak akan berubah lagi.
*   **Pengacakan Jawaban:** Di setiap butir soal (Pilihan Ganda), pilihan A, B, C, D, E juga diacak urutannya sebelum dikirim ke frontend. Backend harus menyimpan mapping (peta) bahwa untuk User A, pilihan "A" adalah jawaban ID #45, sedangkan untuk User B, pilihan "C" adalah jawaban ID #45.
