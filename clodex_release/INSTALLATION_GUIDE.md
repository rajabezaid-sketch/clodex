# 📦 دليل تثبيت CloDex.net - موقع تحميل البرامج

## 📋 المتطلبات الأساسية

### 1. متطلبات السيرفر
| المتطلب | الحد الأدنى | الموصى به |
|---------|-------------|-----------|
| RAM | 1 GB | 2 GB+ |
| CPU | 1 Core | 2 Cores+ |
| Storage | 10 GB | 20 GB+ |
| OS | Ubuntu 20.04+ / CentOS 8+ | Ubuntu 22.04 |

### 2. البرامج المطلوبة
- **Node.js** v18+ (للـ Frontend)
- **Python** 3.9+ (للـ Backend)
- **MongoDB** 4.4+ (قاعدة البيانات)
- **Nginx** (كـ Reverse Proxy)
- **PM2** أو **Supervisor** (لإدارة العمليات)

---

## 🚀 خطوات التثبيت

### الخطوة 1: تثبيت المتطلبات على السيرفر

```bash
# تحديث النظام
sudo apt update && sudo apt upgrade -y

# تثبيت Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# تثبيت Python 3.9+
sudo apt install -y python3 python3-pip python3-venv

# تثبيت MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# تثبيت Nginx
sudo apt install -y nginx

# تثبيت PM2 (لإدارة العمليات)
sudo npm install -g pm2
```

### الخطوة 2: رفع الملفات

```bash
# إنشاء مجلد المشروع
sudo mkdir -p /var/www/clodex
cd /var/www/clodex

# رفع الملفات (عبر FTP/SFTP/SCP)
# أو استخدام Git
git clone [your-repo-url] .

# تعيين الصلاحيات
sudo chown -R www-data:www-data /var/www/clodex
```

### الخطوة 3: إعداد Backend (FastAPI)

```bash
cd /var/www/clodex/backend

# إنشاء بيئة افتراضية
python3 -m venv venv
source venv/bin/activate

# تثبيت المكتبات
pip install -r requirements.txt

# إنشاء ملف .env
cat > .env << EOF
MONGO_URL=mongodb://localhost:27017
DB_NAME=clodex_production
CORS_ORIGINS=https://clodex.net,https://www.clodex.net
JWT_SECRET=your-super-secret-key-change-this-in-production
EMERGENT_LLM_KEY=your-emergent-key-here
EOF
```

### الخطوة 4: إعداد Frontend (React)

```bash
cd /var/www/clodex/frontend

# تثبيت الحزم
npm install
# أو
yarn install

# إنشاء ملف .env.production
cat > .env.production << EOF
REACT_APP_BACKEND_URL=https://clodex.net
EOF

# بناء المشروع للإنتاج
npm run build
# أو
yarn build
```

### الخطوة 5: إعداد PM2 لتشغيل Backend

```bash
cd /var/www/clodex/backend

# إنشاء ملف ecosystem
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'clodex-backend',
    script: 'venv/bin/uvicorn',
    args: 'server:app --host 0.0.0.0 --port 8001',
    cwd: '/var/www/clodex/backend',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
EOF

# تشغيل Backend
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### الخطوة 6: إعداد Nginx

```bash
# إنشاء ملف التكوين
sudo nano /etc/nginx/sites-available/clodex
```

**محتوى الملف:**
```nginx
server {
    listen 80;
    server_name clodex.net www.clodex.net;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name clodex.net www.clodex.net;

    # SSL Certificates (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/clodex.net/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/clodex.net/privkey.pem;

    # Frontend (React Build)
    root /var/www/clodex/frontend/build;
    index index.html;

    # Frontend Routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8001/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        
        # CORS Headers
        add_header 'Access-Control-Allow-Origin' '*' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type' always;
    }

    # Static Files Cache
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Upload Size
    client_max_body_size 100M;

    # Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
```

```bash
# تفعيل الموقع
sudo ln -s /etc/nginx/sites-available/clodex /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### الخطوة 7: إعداد SSL (Let's Encrypt)

```bash
# تثبيت Certbot
sudo apt install -y certbot python3-certbot-nginx

# الحصول على شهادة SSL
sudo certbot --nginx -d clodex.net -d www.clodex.net

# التجديد التلقائي
sudo certbot renew --dry-run
```

### الخطوة 8: إنشاء حساب المدير

```bash
cd /var/www/clodex/backend
source venv/bin/activate

python3 << EOF
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
from datetime import datetime

async def create_admin():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["clodex_production"]
    
    # Check if admin exists
    existing = await db.admins.find_one({"email": "admin@clodex.net"})
    if existing:
        print("Admin already exists!")
        return
    
    # Create admin
    hashed = bcrypt.hashpw("admin123".encode(), bcrypt.gensalt())
    admin = {
        "name": "Super Admin",
        "email": "admin@clodex.net",
        "password": hashed.decode(),
        "role": "super_admin",
        "permissions": ["*"],
        "two_fa_enabled": False,
        "created_at": datetime.utcnow()
    }
    
    await db.admins.insert_one(admin)
    print("Admin created successfully!")
    print("Email: admin@clodex.net")
    print("Password: admin123")
    print("⚠️ Please change the password after first login!")

asyncio.run(create_admin())
EOF
```

---

## 📁 هيكل الملفات

```
/var/www/clodex/
├── backend/
│   ├── server.py           # FastAPI Application
│   ├── requirements.txt    # Python Dependencies
│   ├── .env               # Environment Variables
│   ├── uploads/           # Uploaded Files
│   └── venv/              # Python Virtual Environment
│
├── frontend/
│   ├── src/               # React Source Code
│   ├── public/            # Static Files
│   ├── build/             # Production Build (generated)
│   ├── package.json       # Node Dependencies
│   └── .env.production    # Production Environment
│
└── INSTALLATION_GUIDE.md  # This File
```

---

## ⚙️ المتغيرات المطلوبة

### Backend (.env)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=clodex_production
CORS_ORIGINS=https://clodex.net
JWT_SECRET=change-this-to-a-secure-random-string
EMERGENT_LLM_KEY=your-emergent-key  # للـ AI Description
```

### Frontend (.env.production)
```env
REACT_APP_BACKEND_URL=https://clodex.net
```

---

## 🔐 معلومات الدخول الافتراضية

| الحقل | القيمة |
|-------|--------|
| رابط لوحة التحكم | `/cp-admin-2024/login` |
| البريد الإلكتروني | `admin@clodex.net` |
| كلمة المرور | `admin123` |

⚠️ **مهم جداً:** قم بتغيير كلمة المرور فوراً بعد أول تسجيل دخول!

---

## 🔧 أوامر مفيدة

```bash
# التحقق من حالة الخدمات
pm2 status
sudo systemctl status nginx
sudo systemctl status mongod

# إعادة تشغيل Backend
pm2 restart clodex-backend

# عرض سجلات Backend
pm2 logs clodex-backend

# إعادة بناء Frontend
cd /var/www/clodex/frontend
npm run build

# إعادة تشغيل Nginx
sudo systemctl restart nginx

# النسخ الاحتياطي لقاعدة البيانات
mongodump --db clodex_production --out /backup/$(date +%Y%m%d)

# استعادة قاعدة البيانات
mongorestore --db clodex_production /backup/20260125/clodex_production
```

---

## ✅ قائمة التحقق بعد التثبيت

- [ ] الصفحة الرئيسية تعمل
- [ ] صفحة البرامج تعمل مع البحث والفلترة
- [ ] صفحة تفاصيل البرنامج تعمل
- [ ] صفحة التصنيفات تعمل
- [ ] صفحة طلب برنامج تعمل
- [ ] لوحة التحكم تعمل
- [ ] إضافة/تعديل/حذف البرامج يعمل
- [ ] نظام التقييم يعمل
- [ ] نظام التعليقات يعمل
- [ ] تبديل الثيم (فاتح/داكن) يعمل
- [ ] شهادة SSL مفعلة
- [ ] تم تغيير كلمة مرور المدير

---

## 🆘 الدعم الفني

إذا واجهت أي مشاكل:

1. تحقق من سجلات الأخطاء:
   ```bash
   pm2 logs clodex-backend --lines 100
   sudo tail -f /var/log/nginx/error.log
   ```

2. تحقق من اتصال قاعدة البيانات:
   ```bash
   mongosh --eval "db.adminCommand('ping')"
   ```

3. تحقق من صلاحيات الملفات:
   ```bash
   sudo chown -R www-data:www-data /var/www/clodex
   ```

---

## 📝 ملاحظات مهمة

1. **الأمان:**
   - قم بتغيير `JWT_SECRET` إلى قيمة عشوائية قوية
   - قم بتغيير كلمة مرور المدير فوراً
   - فعّل جدار الحماية (UFW)

2. **النسخ الاحتياطي:**
   - قم بعمل نسخ احتياطي يومي لقاعدة البيانات
   - احتفظ بنسخة من مجلد uploads/

3. **الأداء:**
   - استخدم CDN للملفات الثابتة (CloudFlare)
   - فعّل ضغط Gzip في Nginx
   - استخدم Redis للـ caching (اختياري)

---

**تم إنشاء هذا الدليل بتاريخ:** يناير 2026
**الإصدار:** 1.0.0
