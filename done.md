# Sedap Owner — bajarilgan ishlar

Yangi yozuv eng tepaga qo'shiladi.

---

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
