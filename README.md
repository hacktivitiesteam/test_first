# 🏔️ Zirvə Yoldaşı - Ağıllı Yürüş Təcrübəsi Platforması

"Zirvə Yoldaşı" Azərbaycanın dağ yürüşlərini və daxili turizmi populyarlaşdırmaq üçün hazırlanmış innovativ bir rəqəmsal bələdçidir. Bu tətbiq, təhlükəsizliyi ön planda tutaraq, macəra həvəskarlarına Azərbaycanın füsunkar dağlarını kəşf etmək üçün bütün zəruri alətləri və məlumatları təqdim edir.

## 🎯 Layihənin Məqsədi

Layihənin əsas məqsədi, Azərbaycan Dövlət Turizm Agentliyinin təşəbbüsü ilə dağ yürüşü mədəniyyətini inkişaf etdirmək, həvəskar və peşəkar yürüşçülər üçün təhlükəsiz, məlumatlandırıcı və həvəsləndirici bir platforma yaratmaqdır.

## ⚙️ Əsas Funksionallıqlar

Platforma iki əsas hissədən ibarətdir: İstifadəçi Tətbiqi və Admin Paneli.

###  Hiking Tətbiqi (İstifadəçi Tərəfi)

#### 1. **Ana Səhifə (`/home`)**
- **Dinamik Qarşılama:** İstifadəçini adı ilə salamlayır (əgər daxil olubsa).
- **Mövcud Marşrutlar (Carousel):** Mövcud dağ marşrutlarının şəkilləri və adları `192px` hündürlüyündə olan kartlar şəklində üfüqi sürüşən karuseldə göstərilir. Bu, istifadəçilərə vizual olaraq marşrutlarla tanış olmaq imkanı verir.
- **Ağıllı Axtarış Bloku:** İstifadəçilər mövcud marşrutların siyahısından birini seçərək birbaşa həmin marşrutun səhifəsinə keçid edə bilərlər.

#### 2. **AI Marşrut Köməkçisi**
- **Fərdi Təkliflər:** Ana menyudakı "AI Köməkçi" düyməsi ilə açılan pəncərədə istifadəçilər istədikləri **çətinlik səviyyəsini** (asan, orta, çətin, ekspert) və **maraq dairələrini** (şəlalə, tarixi, mənzərəli, göl, meşə) seçirlər.
- **AI Analizi:** Genkit vasitəsilə süni intellekt bu seçimlərə və mövcud marşrutların məlumatlarına (ad, təsvir) əsaslanaraq ən uyğun bir marşrutu təklif edir və qısa səbəbini izah edir.

#### 3. **Marşrut Detal Səhifəsi (`/route/[slug]`)**
- **Vizual Təqdimat:** Səhifənin yuxarısında marşrutun böyük, cəlbedici şəkli və onun üzərində adı və regionu yer alır.
- **Yürüşə Başlama:** "Yürüşə Başla" düyməsi istifadəçi üçün yeni bir `hikeSessions` sənədi yaradır və onu canlı izləmə səhifəsinə yönləndirir.
- **Əsas Göstəricilər:** Məsafə, yüksəklik, müddət və çətinlik səviyyəsi kimi vacib məlumatlar ikonlarla birlikdə xüsusi kartlarda göstərilir.
- **Logistika və Məlumat:** Ən yaxşı mövsüm, su mənbələri, nəqliyyat və ən yaxın qonaq evi haqqında məlumatlar.
- **Rəylər və Qiymətləndirmə:**
  - Giriş etmiş istifadəçilər marşruta 1-dən 5-ə qədər ulduzla reytinq verə və şərh yaza bilərlər.
  - Bütün istifadəçilərin rəyləri (ad, reytinq, şərh, tarix) xronoloji ardıcıllıqla göstərilir.
  - Hər bir istifadəçi yalnız öz yazdığı rəyi silə bilər.

#### 4. **Canlı Yürüş İzləmə Səhifəsi (`/hike/[hikeId]`)**
- **Real Zamanlı Xəritə:** İstifadəçinin mövqeyi OpenStreetMap xəritəsi üzərində real zamanlı olaraq göstərilir.
- **Məkan Paylaşımı:** İstifadəçi bu səhifənin linkini kopyalayaraq yaxınları ilə paylaşa bilər. Linki açan hər kəs onun mövqeyini izləyə bilər.
- **Yürüşü Bitirmə:** İstifadəçi "Yürüşü Bitir" düyməsinə basaraq sessiyanı dayandıra və ana səhifəyə qayıda bilər.
- **SOS Düyməsi:** Ekranın sağ alt küncündə həmişə görünən təcili yardım düyməsi (simulyasiya).

#### 5. **Qeydiyyat və Profil Sistemi**
- **Sadə Qeydiyyat (`/signup`):**
  - **Məcburi Sahələr:** `Ad`, `Soyad`, `Email`. Bu məlumatlar əsasında istifadəçi üçün unikal `login` və təsadüfi `password` yaradılır.
  - **Könüllü Sahələr:** İstifadəçilərdən daha yaxşı təkliflər vermək üçün `Cins`, `Yaş`, `Ailə (Uşaq sayı)`, `Region`, səyahət vərdişləri və s. kimi məlumatlar istənilir.
- **Profil Səhifəsi (`/profile`):**
  - Giriş etmiş istifadəçilər qeydiyyat zamanı daxil etdikləri bütün könüllü məlumatları burada görə və istədikləri zaman yeniləyə bilərlər.
  - Təcili vəziyyətlər üçün "Təcili Əlaqə E-poçtu" sahəsi əlavə etmək mümkündür.

### 🔑 Admin Paneli (`/admin`)

- **Giriş:** Admin panelinə giriş `/admin/login` səhifəsindən statik parol ("Admin2025") vasitəsilə həyata keçirilir.
- **Naviqasiya:** Sol tərəfdə yerləşən menyu vasitəsilə bütün bölmələrə asan keçid təmin edilir.
- **Bölmələr:**
  - **İdarə Paneli (`/admin`):** Dağ marşrutlarını idarə etmək üçün əsas səhifə. Burada yeni marşrut yaratmaq, mövcud olanı redaktə etmək və ya silmək mümkündür.
  - **İstifadəçilər (`/admin/users`):** Qeydiyyatdan keçmiş bütün istifadəçilərin məlumatlarına (ad, soyad, email, yaş, region və s.) baxış.
  - **Müraciətlər (`/admin/feedback`):** "Bizimlə Əlaqə" forması vasitəsilə göndərilən bütün mesajların siyahısı.
  - **Rəylər (`/admin/reviews`):** Marşrutlara yazılmış bütün rəylərə baxmaq və istənilməyən rəyləri silmək imkanı.

## 💾 Saxlanılan Məlumatlar (Firestore Strukturu)

Tətbiq aşağıdakı məlumatları `Firestore` verilənlər bazasında saxlayır:

1.  **`/users/{userId}`:**
    - İstifadəçi profillərini saxlayır.
    - **Sahələr:** `name`, `surname`, `email`, `login`, `password`, `emergencyContactEmail`, `gender`, `age`, `family`, `region`, `trips_per_year`, `avg_budget_per_year`, `favorite_destination`, `vacation_type`, `travel_interest`, `profileComplete` (boolean).

2.  **`/mountainRoutes/{routeId}`:**
    - Hər bir marşrut üçün detallı məlumatları ehtiva edir.
    - **Sahələr:** `name` (az, en, ru), `description` (az, en, ru), `imageUrl`, `distance` (km), `elevationGain` (m), `duration` (saat), `difficulty` (easy, medium, hard, expert), `region`, `mapUrl`, `bestSeason` (array), `waterSources`, `transportLinks`, `nearestGuesthouse`.

3.  **`/reviews/{reviewId}`:**
    - Marşrutlara yazılan rəyləri və reytinqləri saxlayır.
    - **Sahələr:** `routeSlug`, `userId`, `userName`, `rating` (1-5), `comment`, `createdAt` (timestamp).

4.  **`/hikeSessions/{hikeId}`:**
    - Aktiv yürüş sessiyaları haqqında canlı məlumatları saxlayır.
    - **Sahələr:** `userId`, `routeSlug`, `startTime`, `estimatedEndTime`, `location` (GeoPoint).

5.  **`/feedback/{feedbackId}`:**
    - Əlaqə formundan göndərilən mesajları saxlayır.
    - **Sahələr:** `name`, `surname`, `email`, `message`, `createdAt` (timestamp).

## 🛠️ Texniki Xüsusiyyətlər

- **Frontend:** Next.js, React, TypeScript
- **Styling:** Tailwind CSS, ShadCN UI (komponent kitabxanası)
- **Backend və Verilənlər Bazası:** Firebase (Firestore, Authentication)
- **Generative AI:** Google Genkit (`gemini-2.5-flash` modeli)
- **Dizayn:** Təbiətdən ilhamlanmış rəng palitrası (tünd yaşıl, mavi, qəhvəyi), minimalist və funksional interfeys.
# test_first
# test_first
# test_first
