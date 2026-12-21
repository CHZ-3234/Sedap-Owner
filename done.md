# Sedap Owner — bajarilgan ishlar

Yangi yozuv eng tepaga qo'shiladi.

---

## 2026-12-21 — Oylik ishga qarab hisoblanadi
- Faqat kelgan kun uchun emas: oylik = oklad × davomat × (doimiy qism + ish qismi × ish natijasi). Doimiy qism boshlang'ich 50%.
- Ish natijasi = bajarilgan ish / norma (ko'pi bilan 100%): oshpaz — tayyorlagan buyurtmalari, kassir — qabul qilganlari,
  menejer/ofitsiant/farrosh — o'z filialining buyurtmalari. Kechikish jarimasi oshpazda qoladi.
- Oylik jadvalida "Ish natijasi" ustuni (foiz va bajarilgan/norma). Analitika qoidalar formasida doimiy qism va normalar o'zgartiriladi.
- Yangi sozlamalar: `fixedSharePercent`, `cookDailyNorm`, `cashierDailyNorm`, `branchDailyNorm` (server `settings`, seed va README yangilandi).
- O'zgargan: `utils/payroll.js`, `utils/delays.js`, `PayrollPage.jsx`, `AnalyticsPage.jsx`.

## 2026-12-21 — Xodimni yumshoq o'chirish
- Xodim o'chirilganda yozuv bazadan olib tashlanmaydi: `status: 'deleted'`, `deletedAt` yoziladi, yuz belgisi tozalanadi.
  Sabab: json-server `DELETE` xodimga bog'liq davomat va oylik yozuvlarini ham o'chirib yuborar edi.
- Xodimlar, filiallar, profil sahifalarida va rollar oynasida o'chirilganlar ko'rinmaydi (`selectLiveWorkers`).
  Oylik, davomat, buyurtmalar, tahlil sahifalari barcha yozuvlarni ko'radi, shuning uchun tarix saqlanadi.
- O'chirish oynasi matni yangilandi.

## 2026-12-21 — Davomat va yuzni ro'yxatga olish
- **Davomat** `/attendance`: kun va filial bo'yicha jadval — xodim, keldi, ketdi ("ishda" bugun hali ketmaganlarga), holat
  (keldi / kech keldi / kelmadi / dam kuni / hali kelmadi), usul (yuz / qo'lda), yuz ro'yxatdami. Tepada: ishlashi kerak, keldi, kech keldi,
  kelmadi, yuz ro'yxatdagilar soni. "Kech keldi" — smena boshlanishidan keyin `lateGraceMin` (boshlang'ich 15) daqiqadan so'ng.
- **Yuzni ro'yxatga olish** (kamera oynasi): 3 ta suratdan o'rtacha 128 sonli yuz belgisi `workers.faceDescriptor` ga yoziladi (rasm saqlanmaydi);
  bir nechta yuz yoki yuz yo'q bo'lsa rad etadi; yuzni o'chirish mumkin. Kutubxona `@vladmandic/face-api`, modellar CDN'dan, faqat kerak bo'lganda yuklanadi.
- **Qo'lda belgilash**: Owner keldi/ketdi vaqtini kiritadi yoki o'zgartiradi, "Kelmadi deb belgilash" yozuvni olib tashlaydi (ikki bosqichli tasdiq).
- `src/utils/face.js` — Cashier va Cooker kirishi uchun tayyor funksiyalar: `detectDescriptor`, `findMatch` (chegara 0.5), `startCamera`.
- Yangi: `src/pages/attendance/AttendancePage.jsx`, `src/components/attendance/FaceEnrollModal.jsx`, `ManualModal.jsx`, `src/utils/face.js`, `src/utils/attendance.js`.
- O'zgargan: `attendanceSlice.js`, `navigation.js`, `AppRoutes.jsx`, `package.json` (`@vladmandic/face-api`).

## 2026-12-21 — Oylik, xodim oyligi va smenasi, ingredientlar
- **Oylik** `/payroll`: oy tanlanadi (oldingi/keyingi), filial filtri. Har xodim: oylik, ishlagan kunlar / reja, hisoblangan,
  jarima (kechikish soni bilan), bonus, avans, qo'lga tegadigan summa, holat. Tepada jami hisoblangan, jarima va to'lanishi kerak summa.
  Bonus/avans oynasi (qo'lga tegadigan summa oldindan ko'rinadi), "To'landi" belgisi (to'langan oy tahrirlanmaydi, "Bekor qilish" bor).
  Formula: `oylik ÷ reja kunlari × ishlagan kunlar − jarima + bonus − avans`; jarima faqat oshpazlarga: kechikkan buyurtmalar × jarima% × oylik,
  hisoblangan summadan oshmaydi. Reja kunlari smena jadvalidan, xodim qo'shilgan kundan boshlab hisoblanadi.
- **Xodim formasi**: oylik (so'm), ish jadvali (2 kun ish 2 kun dam / har kuni, yakshanbadan tashqari), 2/2 uchun smena boshlanadigan sana.
- **Ingredientlar** taom detalida (`/foods/:id`): ro'yxat, qo'shish va olib tashlash (`products[].ingredients`, Cashier ham shuni ishlatadi).
- Yangi: `src/pages/payroll/PayrollPage.jsx`, `src/components/payroll/AdjustModal.jsx`, `src/features/attendance/attendanceSlice.js`, `src/features/payroll/payrollSlice.js`.
- O'zgargan: `WorkerFormModal.jsx`, `workersSlice.js` (yangi xodimda oylik/smena), `utils/schedule.js`, `FoodDetailPage.jsx`, `store.js`, `navigation.js`, `AppRoutes.jsx`.

## 2026-12-21 — Buyurtmalar va Analitika
- **Buyurtmalar** `/orders`: jadval (№, vaqt, filial, mijoz, taomlar, summa, oshpaz, holat, muddat). Kechikkan qator qizil:
  "Kechikdi N daq" (tayyor bo'lgan) yoki "N daq o'tdi" (hali tayyor emas). Filtrlar: filial, Kun / Oy / Hammasi, holat, faqat kechikkanlar.
  Tepada 4 karta (buyurtmalar, jarayonda, kechikkanlar, hozir kechikayotganlar). Sahifa har 30 soniyada yangilanadi.
- **Analitika** `/analytics`: Kun / Hafta / Oy / Yil va filial bo'yicha: kechikishlar soni va foizi, o'rtacha tayyorlash vaqti,
  oshxona bahosi (Cooker paneli yozgan `rating`), jarimalar, bekor qilinganlar; oshpazlar jadvali (buyurtma, kechikkan, o'rtacha vaqt,
  baho, jarima); soatlar bo'yicha yuk (kechikkanlari qizil); kategoriya bo'yicha tushum.
- **Kechikish qoidalari** (Analitika pastida): asosiy muddat, navbatdagi har buyurtma uchun qo'shimcha daqiqa, jarima foizi — `PATCH /settings`.
- Yangi: `src/utils/kitchen.js`, `src/features/settings/settingsSlice.js`, `src/pages/orders/OrdersPage.jsx`, `src/pages/analytics/AnalyticsPage.jsx`.
- O'zgargan: `src/app/store.js`, `src/config/navigation.js`, `src/routes/AppRoutes.jsx`. Server: `seed-demo.mjs` (baho va `completedAt`).

## 2026-12-21 — Taomlar, taom detali, Taqvim
- **Taomlar** `/foods`: kategoriya tablari (soni bilan), "Hammasi" da kategoriya bo'yicha bo'limlar, qidiruv, holat filtri
  (Menyuda / Menyuda yo'q / Chegirmada), 4 ta statistika kartasi. Kartada rasm, narx, chegirma (eski narx chizilgan, "-20%").
  Rasm bo'lmasa emoji, u ham bo'lmasa ikonka (rasm sinsa ham sahifa buzilmaydi).
- **Taom detali** `/foods/:id`: katta rasm, kategoriya, narx va chegirma muddati, Chegirma qo'yish / olish, Menyudan olish / qaytarish,
  sotilgan dona, tushum, buyurtmalar soni, oxirgi sotilgan kun, oxirgi 6 oy grafigi, filiallar bo'yicha sotuv.
- **Taqvim** `/calendar`: oylik setka (dushanbadan), har kunda buyurtmalar soni va bekor qilinganlar, ko'p buyurtmali kun to'qroq,
  filial filtri, oy statistikasi (buyurtmalar, tushum, eng gavjum kun). Kun bosilsa o'ng tomonda shu kunning buyurtmalari
  (vaqt, mijoz, summa, holat, kechikkan bo'lsa qizil yorliq).
- Yangi: `src/utils/schedule.js`, `delays.js`, `payroll.js`, `foods.js`, `calendar.js`, `src/components/foods/*`, `src/pages/foods/*`, `src/pages/calendar/*`.
- O'zgargan: `productsSlice.js` (kategoriyalar), `navigation.js`, `AppRoutes.jsx`.

## 2026-12-14 — Rollar, xodimni tahrirlash, filiallar
- **Rollar**: Xodimlar sahifasida "Rollar" oynasi — owner yangi lavozim qo'shadi (masalan, "Ofitsiant"),
  keraksizini o'chiradi. Tizim rollari (owner, manager, cashier, cooker, courier) o'chmaydi; xodimi bor rol ham o'chmaydi.
  Rollar serverdagi `roles` jadvalidan keladi, yangi rol xodim formasida, filtrda va yorliqlarda chiqadi.
- **Xodim qo'shish oynasi** endi butun ekran markazida ochiladi (portal).
- **Xodimni tahrirlash**: har qatorda qalam tugmasi — ism, telefon, email, lavozim, filial, holat. Owner faqat
  ism, telefon va emailini o'zgartiradi. Parol bu oynada o'zgarmaydi.
- **Filiallar**: "Yangi filial" (nom, 3 harfli kod — takrorlanmaydi, manzil, telefon), kartadagi "Batafsil" →
  `/branches/:id`: ma'lumot + Tahrirlash / O'chirish, filial statistikasi (Kun/Hafta/Oy/Yil, 4 karta, grafik),
  filial xodimlari (davrdagi buyurtmalari bilan), so'nggi 10 buyurtma.
- **Filialni o'chirish**: xodimi bor filial o'chmaydi (avval xodimlarni boshqa filialga o'tkazish kerak).
  O'chirish yumshoq: filial `status: "deleted"` bo'ladi va ro'yxatdan yo'qoladi, buyurtmalari esa qoladi va
  Dashboard reytingida "O'chirilgan filial" qatorida ko'rinadi. Sabab: json-server'ning `DELETE` so'rovi
  `branchId` si shu filialga teng hamma buyurtmani ham o'chirib yuboradi.
- Server: owner yozuvidagi `branchId: null` olib tashlandi — u bilan json-server'da har qanday `DELETE`
  (xodimni o'chirish ham) 500 xato berardi.
- Yangi fayllar: `src/features/roles/rolesSlice.js`, `src/hooks/useRoles.js`, `src/components/workers/RolesModal.jsx`,
  `src/components/branches/BranchFormModal.jsx`, `DeleteBranchDialog.jsx`, `src/pages/branches/BranchDetailPage.jsx`.
- O'zgargan: `workersSlice.js`, `WorkersPage.jsx`, `WorkerFormModal.jsx`, `DeleteWorkerDialog.jsx`, `BranchesPage.jsx`,
  `ProfilePage.jsx`, `AppRoutes.jsx`, `src/app/store.js`, `src/utils/analytics.js`.

## 2026-12-14 — Navbar va Sidebar qayta dizayn
- Navbar: "Yangi xodim" tugmasi, "Barcha filiallar" / "Boshqaruv faol" yorliqlari olib tashlandi.
  Endi: "Sedap / sahifa nomi", sana va soat, qo'ng'iroqcha, profil menyusi (Profil, Chiqish).
- Sidebar to'q yashil: faol bo'limda oltin chiziq, Dashboard yonida sotilmayotganlar soni,
  pastda foydalanuvchi kartasi va chiqish tugmasi. Takrorlanuvchi statistika bloklari olib tashlandi.
- Kontent maydoni to'q ramka ichidagi yumaloq panel (sidebar bilan yaxlit); sahifa almashganda panel tepaga qaytadi.
- Ranglar yumshatildi: `--color-sidebar` (chuqur yashil) va `--color-panel` (och yashil fon) `src/index.css` da.
- Bir vaqtda takroriy so'rov ketmasligi uchun `fetchSales` / `fetchProducts` ga `condition` qo'shildi.
- O'zgargan fayllar: `src/components/layout/Navbar.jsx`, `Sidebar.jsx`, `OwnerLayout.jsx`, `src/config/navigation.js`, `src/index.css`,
  `src/features/sales/salesSlice.js`, `src/features/products/productsSlice.js`.

## 2026-12-14 — Sotilmayotganlar uchun bildirishnoma
- Navbar'da qo'ng'iroqcha (har sahifada): qizil son va ro'yxat, bosilsa Dashboard'dagi blokka olib boradi.
- Dashboard tepasida qizil banner: "N ta mahsulot uzoq sotilmayapti" + "Ko'rish".
- Faqat chora ko'rilmaganlar sanaladi: chegirma qo'yilgan yoki menyudan olingan mahsulot bildirishnomadan chiqadi.
- O'zgargan fayllar: `src/hooks/useSlowProductAlerts.js`, `src/components/layout/NotificationBell.jsx`, `Navbar.jsx`,
  `src/pages/dashboard/DashboardPage.jsx`, `src/components/dashboard/SlowProducts.jsx`.

## 2026-12-14 — Dashboard va sotilmayotgan mahsulotlar
- "Sotuvlar" sahifasi "Dashboard" ga aylandi: Kun / Hafta / Oy / Yil (kalendar bo'yicha), filial filtri.
- Kartalar: tushum (faqat to'langan), buyurtmalar, bekor qilinganlar (foiz 10% dan oshsa qizil), o'rtacha chek.
- Bloklar: tushum grafigi, top 5 taom, filiallar reytingi, kassirlar kesimi, sotilmayotgan mahsulotlar
  (chegirma qo'yish, chegirmani olish, menyudan olish / qaytarish).
- Frontend'dagi soxta demo sotuvlar (`demoSales.js`, `menu.js`) olib tashlandi — hamma raqam serverdan.
- Demo tarix: `../sedap-server/scripts/seed-demo.mjs`.
- O'zgargan fayllar: `src/utils/analytics.js`, `src/pages/dashboard/DashboardPage.jsx`, `src/components/dashboard/*`,
  `src/features/products/productsSlice.js`, `src/features/sales/salesSlice.js`, `src/app/store.js`,
  `src/components/common/StatCard.jsx`, `TrendBadge.jsx`, `src/routes/AppRoutes.jsx`, `src/config/navigation.js`.

## 2026-12-14 — json-server'ga moslash
- Login `GET /workers?email&password` orqali, chiqish faqat frontend'da.
- Oshpaz roli `cooker` (db.json bilan bir xil), sanalar o'zbekcha oy nomlari bilan, filial ochilgan sanasi `createdAt` dan.
