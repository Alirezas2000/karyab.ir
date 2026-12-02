# کاریاب (Karyab)

پلتفرم نمایشی کاریابی و فریلنسری با React، دو زبانه (فارسی و انگلیسی)، بدون بک‌اند. کارفرما پروژه ثبت می‌کند، کارلنسر درخواست می‌فرستد، بعد از پذیرش گفتگوی اختصاصی ساخته می‌شود و پنل مدیریت جداگانه‌ای وجود دارد.

> **توجه:** این پروژه فقط نمونه‌کار است. احراز هویت، پیامک تأیید، پرداخت، فیلتر چت و پنل مدیریت همگی **نمایشی** هستند و امنیت واقعی ندارند. همه داده‌ها فقط در LocalStorage مرورگر ذخیره می‌شوند. رمز عبور، کد ملی یا شماره کارت واقعی وارد نکنید.

## امکانات

- صفحه اصلی با جستجو و فیلتر واقعی آگهی‌ها، ۳۰ دسته شغلی، آمار، نظرات و پروژه‌های پیشنهادی
- ثبت‌نام چهارمرحله‌ای (موبایل، کد تأیید نمایشی، اطلاعات و رمز، انتخاب نقش) و ورود
- پنل کارفرما: ثبت پروژه، پروژه‌های من، درخواست‌های دریافتی، قبول و رد، تکمیل پروژه
- پروفایل کارلنسر با تصویر، مهارت‌ها، سوابق و رزومه PDF
- ارسال درخواست با سهمیه رایگان (۳ درخواست فعال)، سه پلن اشتراک و پرداخت نمایشی
- چت اختصاصی با فیلتر نمایشی شماره تلفن، کارت و لینک، توافق مبلغ و صفحه پیش‌پرداخت نمایشی
- پنل مدیریت مستقل با داشبورد، نمودارها، مدیریت کاربران، پروژه‌ها، درخواست‌ها، پیام‌ها و نظرات، آمار و تنظیمات
- دو زبانه با تغییر آدرس (`/fa/...` و `/en/...`)، راست‌به‌چپ و چپ‌به‌راست
- فونت‌های محلی (Vazirmatn و Inter) بدون CDN

## تکنولوژی‌ها

React، Vite، JavaScript، React Router DOM، CSS Modules، Lucide React، Recharts، JSON و LocalStorage.

## پیش‌نیازها

Node.js نسخه ۲۰.۱۹ یا بالاتر (یا ۲۲.۱۲ به بالا) و Git.

## نصب و اجرا

```bash
npm install
npm run dev
```

سایت روی `http://localhost:5173` باز می‌شود.

## ساخت (Build)

```bash
npm run build      # ساخت معمولی (base = /)
npm run preview    # مشاهده خروجی ساخته‌شده
```

خروجی داخل پوشه `dist` قرار می‌گیرد و فایل `404.html` به‌صورت خودکار ساخته می‌شود.

## انتشار روی GitHub Pages

### ۱. ساخت مخزن و ارسال کد

یک مخزن خالی به نام `karyab` در GitHub بسازید، سپس:

```bash
git init
git add .
git commit -m "Karyab demo"
git branch -M main
git remote add origin https://github.com/USERNAME/karyab.git
git push -u origin main
```

(به‌جای `USERNAME` نام کاربری GitHub خود را بنویسید.)

### ۲. انتشار با آدرس github.io

```bash
npm run deploy
```

این دستور سایت را با `base=/karyab/` می‌سازد و در شاخه `gh-pages` منتشر می‌کند. اگر نام مخزن شما چیز دیگری است، عبارت `--base=/karyab/` در اسکریپت `build:pages` فایل `package.json` را با نام مخزن عوض کنید.

### ۳. فعال‌سازی Pages

در GitHub به **Settings، بخش Pages** بروید و این مقادیر را بگذارید:

- Source: **Deploy from a branch**
- Branch: **gh-pages** و پوشه **/(root)**

بعد از یکی دو دقیقه سایت در `https://USERNAME.github.io/karyab/` در دسترس است.

## دامنه اختصاصی (karyab.ir)

### ۱. انتشار برای دامنه

```bash
npm run deploy:domain
```

این دستور سایت را با `base=/` می‌سازد و فایل `CNAME` شامل `karyab.ir` را کنار آن می‌گذارد. اگر دامنه شما فرق دارد، مقدار `--cname=karyab.ir` را در اسکریپت `build:domain` عوض کنید.

### ۲. تنظیم DNS

در پنل ثبت دامنه، این رکوردها را بسازید (آدرس‌ها را با مستندات رسمی GitHub Pages مطابقت دهید):

| نوع | نام | مقدار |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | USERNAME.github.io |

### ۳. تنظیم در GitHub

در **Settings، بخش Pages** در فیلد **Custom domain** مقدار `karyab.ir` را وارد و ذخیره کنید. بعد از تأیید DNS گزینه **Enforce HTTPS** را فعال کنید. صدور گواهی ممکن است چند ساعت طول بکشد.

## لوگو و فاوآیکن

- لوگو: `src/assets/images/logo.png` (هر فرمتی با نام `logo.*` پذیرفته می‌شود)
- فاوآیکن: `public/favicon.png` (آدرس آن در `index.html` تنظیم شده است)

## فونت‌ها

فایل‌های `woff2` داخل `src/assets/fonts/` هستند و با `@font-face` در `src/styles/fonts.css` بارگذاری می‌شوند. هیچ درخواستی به CDN فونت ارسال نمی‌شود.

## ساختار فایل‌ها

```
karyab/
├─ public/
│  └─ favicon.png
├─ scripts/
│  ├─ generate-otp-codes.mjs      ساخت otp-codes.json
│  └─ prepare-dist.mjs            ساخت 404.html و CNAME بعد از build
├─ src/
│  ├─ assets/
│  │  ├─ fonts/                   Vazirmatn و Inter
│  │  └─ images/                  لوگو
│  ├─ components/                 Header، Footer، JobCard، SearchBar، Modal، Toast، Form و ...
│  ├─ contexts/                   Language، Data، Auth، AdminAuth، Toast
│  ├─ data/                       داده‌های اولیه JSON
│  ├─ hooks/
│  ├─ layouts/                    MainLayout و AdminLayout
│  ├─ locales/                    fa.json، en.json، admin.fa.json، admin.en.json
│  ├─ pages/                      Home، JobDetails، Chat، Employer، Freelancer، Admin و ...
│  ├─ routes/                     AppRoutes و guards
│  ├─ services/                   لایه داده (LocalStorage)
│  ├─ styles/                     global، variables، fonts، admin
│  ├─ utils/
│  ├─ App.jsx
│  └─ main.jsx
├─ index.html
├─ package.json
└─ vite.config.js
```

فایل‌های `src/data`: `admin.json`، `categories.json`، `jobs.json`، `otp-codes.json`، `packages.json`، `payments.json`، `requests.json`، `reviews.json` و `users.json`.

## اطلاعات ورود آزمایشی

| بخش | اطلاعات |
|---|---|
| ادمین (`/admin`) | نام کاربری `admin` و رمز `Admin1234` |
| کارفرمایان نمونه | شماره‌های `09120000001` تا `09120000006` |
| کارلنسرهای نمونه | شماره‌های `09130000001` تا `09130000010` |
| رمز حساب‌های نمونه | `Demo1234` |
| کد تأیید ثبت‌نام | هر عدد چهاررقمی بین `1000` و `9999` |

## نکات امنیتی

- این سایت بک‌اند ندارد. نام کاربری و رمز ادمین داخل کد سایت است و هر بازدیدکننده می‌تواند آن را ببیند.
- رمزها با یک هش نمایشی ذخیره می‌شوند که امنیت واقعی ندارد.
- فیلتر چت فقط نمایشی است و به‌راحتی دور زده می‌شود.
- پرداخت و پیش‌پرداخت نمایشی‌اند و هیچ اطلاعات بانکی دریافت یا ذخیره نمی‌شود.
- همه داده‌ها فقط در مرورگر کاربر می‌مانند. کلیدها با پیشوند `karyab_` ذخیره می‌شوند.

## عیب‌یابی

- **صفحه سفید بعد از انتشار:** معمولاً `base` با نام مخزن یکی نیست. اسکریپت `build:pages` را بررسی کنید.
- **خطای 404 هنگام رفرش:** مطمئن شوید `dist/404.html` وجود دارد (با `npm run build:pages` ساخته می‌شود).
- **تغییرات بعد از انتشار دیده نمی‌شود:** کش مرورگر را پاک کنید و چند دقیقه صبر کنید.
- **بازنشانی داده‌ها:** از پنل مدیریت، بخش تنظیمات، یا پاک کردن LocalStorage مرورگر.