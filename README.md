# Sedap Owner

Sedap restoran tarmog'i uchun owner (rahbar) paneli. Xodimlarni yaratish va o'chirish, barcha filiallarni kuzatish hamda sotuvlar monitoringini bitta joyda boshqarish.

## Texnologiyalar

- React 19 + Vite
- Tailwind CSS 4 + daisyUI 5 (custom `owner` theme)
- React Router DOM 7 (protected/public route'lar)
- Redux Toolkit + Redux Persist (auth sessiyasi)
- React Icons, React Toastify
- Axios + Sedap API (`Server/server.js`)

## Imkoniyatlar

- **Owner kirishi** — faqat `owner` roli uchun. Menejer, kassir, oshpaz va kuryerlar rad etiladi.
- **Sotuvlar** — Monitor'dagi kabi to'liq analitika:
  - bugungi tushum, mijozlar, o'rtacha chek va eng faol soat;
  - `Bugun`, `1 hafta`, `1 oy` davrlari;
  - oldingi davrga nisbatan o'sish/pasayish;
  - soatlik yoki kunlik tushum grafigi;
  - filiallar kesimi, top taomlar va so'nggi buyurtmalar;
  - owner uchun filial bo'yicha filtr.
- **Xodimlar** — yangi xodim yaratish, ro'yxatdan qidirish, lavozim/filial bo'yicha filtrlash va xodimni o'chirish.
  - Owner o'z hisobini o'chira olmaydi.
  - Email va telefon raqamlari takrorlanmasligi serverda tekshiriladi.
- **Filiallar** — barcha filiallar kartalari: manzil, telefon, menejer, xodimlar, bugungi va haftalik tushum.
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
│   │   ├── sales/                        # Monitor uslubidagi sotuv komponentlari
│   │   └── workers/                      # WorkerFormModal, DeleteWorkerDialog
│   ├── config/navigation.js
│   ├── data/
│   │   ├── menu.js                       # taomlar narxi va emoji
│   │   └── demoSales.js                  # o'tgan 59 kun uchun demo tarix
│   ├── features/
│   │   ├── auth/authSlice.js             # loginOwner, logout, selectors
│   │   ├── sales/salesSlice.js           # GET /orders
│   │   └── workers/workersSlice.js       # GET/POST/DELETE /workers
│   ├── pages/
│   │   ├── auth/LoginPage.jsx
│   │   ├── sales/SalesPage.jsx
│   │   ├── workers/WorkersPage.jsx
│   │   ├── branches/BranchesPage.jsx
│   │   ├── profile/ProfilePage.jsx
│   │   └── NotFoundPage.jsx
│   ├── routes/                           # AppRoutes, ProtectedRoute, PublicRoute
│   ├── utils/
│   │   ├── analytics.js                  # davr, tushum, grafik hisob-kitobi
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

- `POST /auth/login` — email/parol orqali token oladi.
- Keyingi barcha so'rovlar `Authorization: Bearer <token>` sarlavhasi bilan yuboriladi.
- `POST /auth/logout` — sessiyani yopadi.
- `GET /orders` — owner uchun barcha filiallar buyurtmalari.
- `GET /branches` — barcha filiallar.
- `GET /workers` — barcha xodimlar (parolsiz).
- `POST /workers` — yangi xodim yaratish.
- `DELETE /workers/:id` — xodimni o'chirish.

Token `localStorage`da saqlanadi, shuning uchun sahifa yangilanganda sessiya davom etadi.

## Ma'lumotlar haqida

- **Tushum** faqat `status: "completed"` buyurtmalar bo'yicha hisoblanadi.
- **Mijozlar** — tanlangan davrda to'lagan noyob mijozlar soni.
- Serverda faqat bugungi buyurtmalar borligi sababli, hafta/oy grafiklari mazmunli bo'lishi uchun `src/data/demoSales.js` o'tgan **59 kun** uchun deterministik demo sotuvlar yaratadi. Bugungi sana demo ro'yxatga kirmaydi — u API'dan olinadi.
- Xodim qo'shish va o'chirish API orqali `Server/db.json`ga saqlanadi.

## Tekshirish

```bash
npm run lint    # oxlint
npm run build   # vite build
```

Brauzerda tekshirilgan oqim: owner login → sotuvlar va davrlar → filial filtri → reload (sessiya saqlanadi) → xodim yaratish (API'da tasdiqlangan) → qidiruv → xodim o'chirish (API'da tasdiqlangan) → filiallar → profil → yangilash → logout → boshqa rol va noto'g'ri parol rad etilishi → mobil/planshet ko'rinishlari.
