# Sedap Owner

Sedap restoran tarmog'i uchun owner (rahbar) paneli. Xodimlarni yaratish va o'chirish, barcha filiallarni kuzatish hamda sotuvlar monitoringini bitta joyda boshqarish.

## Texnologiyalar

- React 19 + Vite
- Tailwind CSS 4 + daisyUI 5 (custom `owner` theme)
- React Router DOM 7 (protected/public route'lar)
- Redux Toolkit + Redux Persist (auth sessiyasi)
- React Icons, React Toastify
- Axios + `../sedap-server` (oddiy json-server 0.17 + `db.json`)

## Imkoniyatlar

- **Owner kirishi** — faqat `owner` roli uchun. Menejer, kassir, oshpaz va kuryerlar rad etiladi.
- **Dashboard** (bosh sahifa `/`):
  - kalendar davrlar: `Kun`, `Hafta` (dushanbadan), `Oy`, `Yil` va filial filtri;
  - 4 karta: tushum, buyurtmalar, bekor qilinganlar (soni, foizi, yo'qotilgan summa; 10% dan oshsa qizil), o'rtacha chek;
  - oldingi davrning shu vaqtiga nisbatan o'sish/pasayish;
  - tushum grafigi (soatlar / kunlar / oylar), top 5 taom, filiallar reytingi, kassirlar kesimi;
  - **sotilmayotgan mahsulotlar**: 14+ kun sotilmagan — sekin, 30+ kun — o'lik;
    chegirma qo'yish (foiz + tugash sanasi) yoki menyudan olish / qaytarish.
- **Xodimlar** — yangi xodim yaratish, tahrirlash, ro'yxatdan qidirish, lavozim/filial bo'yicha filtrlash va xodimni o'chirish.
  - Owner o'z hisobini o'chira olmaydi, o'z lavozimi va holatini o'zgartira olmaydi.
  - Email va telefon raqamlari takrorlanmasligi serverda tekshiriladi.
  - **Rollar** oynasi: yangi lavozim qo'shish va o'chirish. Tizim rollari va xodimi bor rol o'chmaydi.
- **Filiallar** — barcha filiallar kartalari: manzil, telefon, menejer, xodimlar, bugungi va haftalik tushum.
  - "Yangi filial": nom, 3 harfli kod (takrorlanmaydi), manzil, telefon.
  - `/branches/:id` — filial sahifasi: ma'lumot + tahrirlash / o'chirish, Kun/Hafta/Oy/Yil statistikasi va grafik,
    filial xodimlari, so'nggi 10 buyurtma.
  - Xodimi bor filial o'chmaydi. O'chirish yumshoq (`status: "deleted"`): buyurtmalar qoladi va hisobotda
    "O'chirilgan filial" bo'lib ko'rinadi.
- **Profil** — owner ma'lumotlari, tarmoq qamrovi, bugungi ko'rsatkichlar, tizim holati va tizimdan chiqish.

## Struktura

```txt
Owner/
├── src/
│   ├── api/
│   │   ├── client.js                     # axios + Bearer token interceptor
│   │   └── token.js                      # token saqlash/o'qish
│   ├── app/store.js                      # Redux store + persist
│   ├── components/
│   │   ├── common/                       # Logo, PageHeader, StatCard...
│   │   ├── layout/                       # OwnerLayout, Navbar, Sidebar
│   │   ├── dashboard/                    # Dashboard bloklari, SlowProducts, DiscountModal
│   │   └── workers/                      # WorkerFormModal, DeleteWorkerDialog
│   ├── config/navigation.js
│   ├── features/
│   │   ├── auth/authSlice.js             # loginOwner, logout, selectors
│   │   ├── products/productsSlice.js     # GET /products, PATCH /products/:id
│   │   ├── sales/salesSlice.js           # GET /orders
│   │   └── workers/workersSlice.js       # GET/POST/DELETE /workers
│   ├── pages/
│   │   ├── auth/LoginPage.jsx
│   │   ├── dashboard/DashboardPage.jsx
│   │   ├── workers/WorkersPage.jsx
│   │   ├── branches/BranchesPage.jsx
│   │   ├── profile/ProfilePage.jsx
│   │   └── NotFoundPage.jsx
│   ├── routes/                           # AppRoutes, ProtectedRoute, PublicRoute
│   ├── utils/
│   │   ├── analytics.js                  # davrlar, kartalar, grafik, kassirlar, sotilmayotganlar
│   │   ├── formatters.js
│   │   └── workers.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env                                  # VITE_API_URL
└── vite.config.js                        # tailwind plugin + `@` alias (port 5176)
```

## Ishga tushirish

```bash
# 1. Sedap API (Server papkasida)
cd Server
npm install
npm start

# 2. Owner paneli (boshqa terminalda)
cd Owner
npm install
npm run dev
```

Panel: `http://localhost:5176`  
API: `http://localhost:3001`

> `5176` band bo'lsa, Vite keyingi bo'sh portni tanlaydi.

## Demo kirish

| Rol   | Email            | Parol      |
| ----- | ---------------- | ---------- |
| Owner | `owner@sedap.uz` | `owner123` |

Ro'yxatdan o'tish sahifasi yo'q — bu panel faqat owner uchun.

## API bilan ishlash

- Login: `GET /workers?email=...&password=...` — faqat `role: owner` va `status: active` kiradi.
- Chiqish faqat frontend'da sessiyani tozalaydi (json-server'da logout yo'q).
- `GET /orders` — owner uchun barcha filiallar buyurtmalari.
- `GET /branches` — barcha filiallar.
- `GET /workers` — barcha xodimlar.
- `GET /products` — mahsulotlar; `PATCH /products/:id` — `{ discount, discountUntil }` yoki `{ available }`.
- `POST /workers` — yangi xodim yaratish.
- `DELETE /workers/:id` — xodimni o'chirish.

Sessiya `localStorage`da saqlanadi, shuning uchun sahifa yangilanganda davom etadi.

## Ma'lumotlar haqida

- **Tushum** faqat `status: "completed"` buyurtmalar bo'yicha hisoblanadi.
- **Mijozlar** — tanlangan davrda to'lagan noyob mijozlar soni.
- **Bekor qilinganlar foizi** = bekor ÷ davrdagi barcha buyurtmalar.
- Barcha raqamlar faqat serverdagi `orders` dan hisoblanadi. Demo tarix `../sedap-server/scripts/seed-demo.mjs` bilan `db.json` ga yoziladi.
- Xodim qo'shish va o'chirish API orqali `../sedap-server/db.json`ga saqlanadi.

## Tekshirish

```bash
npm run lint    # oxlint
npm run build   # vite build
```

Brauzerda tekshirilgan oqim: owner login → sotuvlar va davrlar → filial filtri → reload (sessiya saqlanadi) → xodim yaratish (API'da tasdiqlangan) → qidiruv → xodim o'chirish (API'da tasdiqlangan) → filiallar → profil → yangilash → logout → boshqa rol va noto'g'ri parol rad etilishi → mobil/planshet ko'rinishlari.
