# 🌸 Arabel's Traveling Plan

Game browser ramah anak prasekolah (usia 4 tahun) yang dapat dimainkan di **iPad, tablet, dan desktop**. 

Arabel tinggal bersama keluarga dan kucing-kucingnya di Cisauk, Tangerang. Pemain melakukan aktivitas sehari-hari yang singkat dan menyenangkan, mengumpulkan koin hadiah, lalu membuka peta perjalanan untuk mengunjungi keluarga di **Serang, Magelang, Jogja, dan liburan ke Bali**.

---

## 🌟 Fitur Utama & Mini Games

1. **Title / Pembuka Interaktif:**
   - Komposisi 1/3 kiri: Karakter Arabel melayang lembut naik-turun (*gentle float*).
   - Komposisi 2/3 kanan: Logo resmi **"Arabel's Travel Plan"** dengan animasi zoom in - zoom out halus.
   - Tombol besar **"Mulai"** untuk membuka petualangan.

2. **Rumah Cisauk (4 Pilihan Permainan):**
   - 🐱 **Cat Feeding:** 4 kucing lucu (Si Telon, Si Gemoy, Si Telin, Si Black) datang dari kiri dan kanan. Beri makan mereka dan dapatkan koin!
   - 🏃 **Catching Reno & Rafael:** Tangkap teman sekolah Arabel yang berlari bolak-balik dengan variasi kecepatan.
   - 🌸 **Watering Flowers:** Ketuk alat siram untuk menyiram 3 bunga hingga mekar membesar.
   - 🌿 **Finding Bu Gun:** Tebak di balik 6 semak di mana Bu Gun bersembunyi. Posisi Bu Gun selalu diacak tiap permainan baru.

3. **Serang, Banten (Sepak Bola Penalti):**
   - Bertemu 3 sepupu: Mas Gavin (kiper cepat), Mbak Adish (kiper sedang), dan Mas Kinand (kiper santai).
   - Arabel menendang penalti ke sudut gawang berukuran 5/8 layar dengan kiper bergantian acak.

4. **Magelang, Jawa Tengah (Hitung Buah Kebun):**
   - Bertemu Kungbah (Eyang Kakung) dan Titut (Eyang Putri).
   - *Blurry white overlay background* saat berhitung agar fokus dan nyaman di mata anak.
   - Pohon Apel (10 buah), Pohon Jeruk (7 buah), dan Pohon Mangga (6 buah) diacak tiap giliran.

5. **D.I. Yogyakarta (Babak Bonus Koin):**
   - Menyapa Oma dan Opa dengan penuh kasih sayang.
   - Kumpulkan koin berkah hingga 20 koin dengan animasi koin berputar 3D!

6. **Pulau Bali (Toko Permen Manis Keluarga):**
   - Latar belakang pemandangan Pura Ulun Danu Bali yang asri.
   - **1/3 Kiri:** Mama, Arabel (di tengah), dan Papa menyapa hangat.
   - **2/3 Kanan:** Pop-up toko permen manis dengan 8 permen beranimasi zoom in/out lembut.
   - Setiap permen berharga **1 koin**.
   - Tombol **"Bayar"** dengan pop-up rincian:
     - Koin Sebelumnya
     - Bayar Permen
     - Koin Tersisa
   - Otomatis melanjutkan perjalanan kembali ke Rumah Cisauk dengan pesawat terbang!

7. **Transisi Perjalanan & Loading Screen Antar Lokasi:**
   - Setiap perpindahan lokasi menampilkan rute perjalanan: `[Asal] 🚗/✈️ ➔ [Tujuan]`.
   - Kendaraan menyesuaikan: Mobil (menghadap ke depan/kanan) untuk perjalanan darat, dan Pesawat Citilink untuk penerbangan Bali.

---

## 🚀 Cara Menjalankan Game Secara Lokal

Game ini dibangun dengan **Vanilla JavaScript modern (ES Modules), HTML5, dan CSS3 murni** tanpa dependensi luar.

### Cara Termudah (Windows 1-Click)
1. Buka folder proyek di:  
   `C:\Users\Katrin\.gemini\antigravity\scratch\arabels-traveling-plan`
2. **Klik ganda file `run.bat`**.
3. Browser default Anda akan otomatis terbuka di `http://localhost:8080`.

### Menjalankan Lewat PowerShell
```powershell
cd C:\Users\Katrin\.gemini\antigravity\scratch\arabels-traveling-plan
powershell -ExecutionPolicy Bypass -File .\server.ps1
```

### Memainkan di iPad / Tablet
1. Pastikan iPad dan komputer terhubung ke jaringan Wi-Fi yang sama.
2. Cek alamat IP lokal komputer Anda (misal `192.168.1.15`).
3. Buka Safari di iPad dan ketik: `http://192.168.1.15:8080`.
4. Di Safari iPad, ketuk tombol Share lalu pilih **"Add to Home Screen"** agar game tampil layar penuh (full-screen) seperti aplikasi native.

---

## 🌐 Alamat Web Game Online (GitHub Pages)

Game ini dapat dimainkan langsung secara online di browser (tanpa perlu install atau menjalankan server lokal) melalui alamat:

👉 **[https://rechirich.github.io/ArabelsTravelPlan/](https://rechirich.github.io/ArabelsTravelPlan/)**

### Cara Mengaktifkan GitHub Pages (Hanya 1 Kali):
1. Buka repository Anda di browser: [https://github.com/rechirich/ArabelsTravelPlan](https://github.com/rechirich/ArabelsTravelPlan)
2. Klik tab **Settings** (di sebelah kanan atas).
3. Di bilah menu kiri, pilih **Pages**.
4. Pada bagian **Build and deployment**:
   - **Source:** Pilih **GitHub Actions** *(disarankan, alur otomatis sudah disiapkan di `.github/workflows/deploy.yml`)*
   - *Atau* pilih **Deploy from a branch** > branch **`main`** / folder **`/(root)`** > klik **Save**.
5. Tunggu sekitar 1 menit. Game Anda resmi aktif online di `https://rechirich.github.io/ArabelsTravelPlan/`!

---

## 🐙 Sambungan ke GitHub & Push

- **Repository HTTPS:** `https://github.com/rechirich/ArabelsTravelPlan.git`
- **Repository SSH:** `git@github.com:rechirich/ArabelsTravelPlan.git`
- **SSH Key Fingerprint:** `SHA256:Ioj3q+DGbuH+xwO/CZPm6HurPrwmaWu3PeEZx/nb4ls`

### Cara Push ke GitHub:
Cukup klik ganda file **`push_to_github.bat`** di dalam folder proyek, atau jalankan perintah berikut di Git Bash / Terminal:

```bash
git init
git branch -M main
git remote add origin https://github.com/rechirich/ArabelsTravelPlan.git
git add .
git commit -m "Polish Arabel's Travel Plan: Serang & Magelang clear placement, fitted non-scrolling map, removed card Main tags, and direct game launch"
git push -u origin main
```
*(Atau jika menggunakan SSH: `git remote set-url origin git@github.com:rechirich/ArabelsTravelPlan.git` lalu `git push -u origin main`)*
