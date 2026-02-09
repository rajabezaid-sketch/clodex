# 🔄 دليل التحديث - CloDex.net

## ✅ هل التحديث آمن؟

**نعم!** البيانات والملفات منفصلة تماماً عن الكود:

| العنصر | الموقع | هل يتأثر بالتحديث؟ |
|--------|--------|-------------------|
| البرامج والتصنيفات | MongoDB | ❌ لا |
| التعليقات والتقييمات | MongoDB | ❌ لا |
| المستخدمين والمشرفين | MongoDB | ❌ لا |
| الإعدادات | MongoDB | ❌ لا |
| الصور المرفوعة | `/backend/uploads/` | ❌ لا |
| كود Frontend | `/frontend/src/` | ✅ يتم تحديثه |
| كود Backend | `/backend/server.py` | ✅ يتم تحديثه |

---

## 📁 البنية المنفصلة

```
/var/www/clodex/
│
├── backend/
│   ├── server.py        ← يمكن تحديثه
│   ├── uploads/         ← لا تحذفه! (الصور المرفوعة)
│   └── .env             ← لا تحذفه! (الإعدادات)
│
├── frontend/
│   ├── src/             ← يمكن تحديثه
│   ├── build/           ← يُعاد بناؤه
│   └── .env.production  ← لا تحذفه!
│
└── MongoDB (منفصلة تماماً)
    └── clodex_production ← قاعدة البيانات
```

---

## 🔄 خطوات التحديث الآمن

### الخطوة 1: النسخ الاحتياطي (مهم!)

```bash
# نسخ احتياطي لقاعدة البيانات
mongodump --db clodex_production --out /backup/$(date +%Y%m%d)

# نسخ احتياطي للملفات المرفوعة
cp -r /var/www/clodex/backend/uploads /backup/uploads_$(date +%Y%m%d)

# نسخ احتياطي لملفات .env
cp /var/www/clodex/backend/.env /backup/backend_env_$(date +%Y%m%d)
cp /var/www/clodex/frontend/.env.production /backup/frontend_env_$(date +%Y%m%d)
```

### الخطوة 2: تحديث Backend

```bash
cd /var/www/clodex/backend

# إيقاف الخدمة مؤقتاً
pm2 stop clodex-backend

# حفظ ملف .env
cp .env /tmp/backend_env_backup

# حفظ مجلد uploads
# (لا تحذفه أبداً!)

# استبدال الملفات الجديدة
# (لا تستبدل .env و uploads/)

# استعادة .env إذا تم حذفه بالخطأ
cp /tmp/backend_env_backup .env

# تثبيت أي مكتبات جديدة
source venv/bin/activate
pip install -r requirements.txt

# إعادة تشغيل الخدمة
pm2 restart clodex-backend
```

### الخطوة 3: تحديث Frontend

```bash
cd /var/www/clodex/frontend

# حفظ ملف .env.production
cp .env.production /tmp/frontend_env_backup

# استبدال الملفات الجديدة (مجلد src/)
# (لا تستبدل .env.production و node_modules/)

# استعادة .env.production
cp /tmp/frontend_env_backup .env.production

# تثبيت أي حزم جديدة
npm install

# إعادة البناء
npm run build

# لا حاجة لإعادة تشغيل - Nginx يخدم الملفات الثابتة
```

### الخطوة 4: التحقق

```bash
# التحقق من حالة Backend
pm2 status
curl http://localhost:8001/api/software

# التحقق من الموقع
curl https://clodex.net
```

---

## ⚠️ ملفات لا تحذفها أبداً

| الملف/المجلد | السبب |
|--------------|-------|
| `/backend/.env` | يحتوي على إعدادات قاعدة البيانات والمفاتيح |
| `/backend/uploads/` | يحتوي على جميع الصور المرفوعة |
| `/frontend/.env.production` | يحتوي على رابط الـ API |
| MongoDB Database | جميع بياناتك! |

---

## 🔧 سيناريوهات التحديث الشائعة

### 1. تحديث صفحة معينة (مثل HomePage)

```bash
# فقط استبدل الملف المحدد
cp new_HomePage.jsx /var/www/clodex/frontend/src/pages/HomePage.jsx

# أعد البناء
cd /var/www/clodex/frontend
npm run build
```

### 2. إضافة ميزة جديدة في Backend

```bash
# استبدل server.py
cp new_server.py /var/www/clodex/backend/server.py

# أعد تشغيل Backend
pm2 restart clodex-backend
```

### 3. تحديث التصميم (CSS)

```bash
# استبدل ملف CSS
cp new_index.css /var/www/clodex/frontend/src/index.css

# أعد البناء
cd /var/www/clodex/frontend
npm run build
```

### 4. إضافة مكتبة جديدة

```bash
# Backend
cd /var/www/clodex/backend
source venv/bin/activate
pip install new-library
pip freeze > requirements.txt

# Frontend
cd /var/www/clodex/frontend
npm install new-package
```

---

## 🛡️ نصائح للأمان

1. **دائماً اعمل نسخة احتياطية قبل أي تحديث**
2. **اختبر التحديث محلياً أولاً إن أمكن**
3. **لا تحذف مجلد uploads/ أبداً**
4. **لا تحذف ملفات .env أبداً**
5. **احتفظ بنسخة من قاعدة البيانات**

---

## 📞 في حالة حدوث مشكلة

### استعادة Backend
```bash
# استعادة من النسخة الاحتياطية
cp /backup/server.py.backup /var/www/clodex/backend/server.py
pm2 restart clodex-backend
```

### استعادة Frontend
```bash
# استعادة من النسخة الاحتياطية
cp -r /backup/src_backup/* /var/www/clodex/frontend/src/
cd /var/www/clodex/frontend
npm run build
```

### استعادة قاعدة البيانات
```bash
mongorestore --db clodex_production /backup/20260125/clodex_production
```

---

**خلاصة:** التحديث آمن تماماً طالما:
1. ✅ لا تحذف `.env` files
2. ✅ لا تحذف `uploads/` folder
3. ✅ لا تحذف قاعدة البيانات MongoDB
4. ✅ تعمل نسخة احتياطية قبل التحديث
