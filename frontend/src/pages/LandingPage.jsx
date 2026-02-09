import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Smartphone, 
  Globe, 
  Shield, 
  Zap, 
  Gamepad2, 
  MessageCircle,
  Cloud,
  Monitor,
  Check,
  ChevronDown,
  Menu,
  X,
  Play,
  ArrowRight
} from 'lucide-react';
import { Button } from '../components/ui/button';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const staggerContainer = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const features = [
    {
      icon: Smartphone,
      title: "أجهزة أندرويد افتراضية",
      description: "احصل على جهاز أندرويد كامل في السحابة، جاهز للاستخدام فوراً",
      large: true
    },
    {
      icon: Globe,
      title: "وصول من أي مكان",
      description: "اتصل من المتصفح أو التطبيق من أي جهاز"
    },
    {
      icon: Shield,
      title: "أمان عالي",
      description: "تشفير كامل وحماية بياناتك"
    },
    {
      icon: Zap,
      title: "أداء فائق",
      description: "سيرفرات قوية لتجربة سلسة"
    },
    {
      icon: Gamepad2,
      title: "دعم الألعاب",
      description: "شغّل أي لعبة أندرويد بسلاسة",
      tall: true
    },
    {
      icon: MessageCircle,
      title: "تطبيقات التواصل",
      description: "واتساب، تلجرام، فيسبوك وأكثر"
    }
  ];

  const plans = [
    {
      name: "أساسي",
      price: "29",
      period: "/شهر",
      description: "مثالي للاستخدام الشخصي",
      features: [
        "جهاز أندرويد واحد",
        "4GB RAM",
        "32GB تخزين",
        "دعم عبر البريد",
        "وصول من المتصفح"
      ],
      featured: false
    },
    {
      name: "متقدم",
      price: "59",
      period: "/شهر",
      description: "للمستخدمين المحترفين",
      features: [
        "3 أجهزة أندرويد",
        "8GB RAM",
        "64GB تخزين",
        "دعم أولوية 24/7",
        "وصول من المتصفح والتطبيق",
        "أداء محسّن للألعاب"
      ],
      featured: true
    },
    {
      name: "احترافي",
      price: "99",
      period: "/شهر",
      description: "للشركات والفرق",
      features: [
        "10 أجهزة أندرويد",
        "16GB RAM",
        "128GB تخزين",
        "دعم مخصص",
        "API للتكامل",
        "لوحة تحكم متقدمة",
        "تقارير وإحصائيات"
      ],
      featured: false
    }
  ];

  const faqs = [
    {
      question: "كيف يعمل DroidBox؟",
      answer: "DroidBox يوفر لك جهاز أندرويد افتراضي يعمل على سيرفرات السحابة. يمكنك الوصول إليه من أي متصفح أو من خلال تطبيقنا، واستخدامه كهاتف حقيقي."
    },
    {
      question: "هل يمكنني تشغيل جميع التطبيقات؟",
      answer: "نعم! يمكنك تثبيت وتشغيل أي تطبيق أندرويد بما في ذلك واتساب، فيسبوك، تيك توك، تلجرام، والألعاب مثل PUBG وFree Fire."
    },
    {
      question: "هل بياناتي آمنة؟",
      answer: "نعم، نستخدم تشفير من طرف إلى طرف وجميع البيانات محفوظة بأمان على سيرفراتنا المحمية."
    },
    {
      question: "كيف أتصل بجهازي الافتراضي؟",
      answer: "يمكنك الاتصال عبر متصفح الويب مباشرة، أو تحميل تطبيقنا على هاتفك الحالي للحصول على تجربة أفضل."
    },
    {
      question: "هل يمكنني الترقية أو إلغاء اشتراكي؟",
      answer: "نعم، يمكنك الترقية أو الإلغاء في أي وقت من لوحة التحكم الخاصة بك."
    }
  ];

  const steps = [
    {
      number: "01",
      title: "سجّل حسابك",
      description: "أنشئ حساباً مجانياً في دقائق"
    },
    {
      number: "02",
      title: "اختر خطتك",
      description: "اختر الخطة المناسبة لاحتياجاتك"
    },
    {
      number: "03",
      title: "ابدأ الاستخدام",
      description: "اتصل بجهازك الافتراضي وابدأ فوراً"
    }
  ];

  return (
    <div className="min-h-screen bg-[#020408] grain">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="section-container">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-[#00FF94] flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-black" />
              </div>
              <span className="text-2xl font-bold text-white">DroidBox</span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-[#94A3B8] hover:text-white transition-colors">المميزات</a>
              <a href="#pricing" className="text-[#94A3B8] hover:text-white transition-colors">الأسعار</a>
              <a href="#how-it-works" className="text-[#94A3B8] hover:text-white transition-colors">كيف يعمل</a>
              <a href="#faq" className="text-[#94A3B8] hover:text-white transition-colors">الأسئلة الشائعة</a>
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <Link to="/login">
                <Button variant="ghost" className="text-[#94A3B8] hover:text-white" data-testid="nav-login-btn">
                  تسجيل الدخول
                </Button>
              </Link>
              <Link to="/register">
                <Button className="bg-[#00FF94] text-black font-bold rounded-full px-6 hover:shadow-[0_0_20px_rgba(0,255,148,0.4)] transition-all hover:scale-105" data-testid="nav-register-btn">
                  ابدأ الآن
                </Button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu">
          <div className="flex justify-end">
            <button onClick={() => setMobileMenuOpen(false)}>
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
          <div className="flex flex-col gap-6 mt-10">
            <a href="#features" className="text-xl text-white" onClick={() => setMobileMenuOpen(false)}>المميزات</a>
            <a href="#pricing" className="text-xl text-white" onClick={() => setMobileMenuOpen(false)}>الأسعار</a>
            <a href="#how-it-works" className="text-xl text-white" onClick={() => setMobileMenuOpen(false)}>كيف يعمل</a>
            <a href="#faq" className="text-xl text-white" onClick={() => setMobileMenuOpen(false)}>الأسئلة الشائعة</a>
            <Link to="/login" className="text-xl text-[#94A3B8]" onClick={() => setMobileMenuOpen(false)}>تسجيل الدخول</Link>
            <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
              <Button className="bg-[#00FF94] text-black font-bold rounded-full px-6 w-full">ابدأ الآن</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 hero-glow" />
        <div className="section-container relative z-10">
          <motion.div 
            className="max-w-4xl mx-auto text-center"
            initial="initial"
            animate="animate"
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00FF94]/10 text-[#00FF94] text-sm font-medium">
                <Zap className="w-4 h-4" />
                جديد: دعم أندرويد 14
              </span>
            </motion.div>
            
            <motion.h1 
              variants={fadeInUp}
              className="text-4xl sm:text-5xl lg:text-7xl font-black text-white mb-6 leading-tight"
            >
              جهاز أندرويد
              <br />
              <span className="gradient-text">في السحابة</span>
            </motion.h1>
            
            <motion.p 
              variants={fadeInUp}
              className="text-lg md:text-xl text-[#94A3B8] mb-10 max-w-2xl mx-auto"
            >
              احصل على جهاز أندرويد افتراضي كامل. شغّل التطبيقات والألعاب من أي مكان، من المتصفح أو الهاتف.
            </motion.p>
            
            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link to="/register">
                <Button 
                  className="bg-[#00FF94] text-black font-bold text-lg rounded-full px-10 py-6 hover:shadow-[0_0_30px_rgba(0,255,148,0.4)] transition-all hover:scale-105 pulse-neon"
                  data-testid="hero-cta-btn"
                >
                  ابدأ مجاناً
                  <ArrowRight className="w-5 h-5 mr-2" />
                </Button>
              </Link>
              <Button 
                variant="outline"
                className="bg-white/5 text-white border-white/10 font-bold text-lg rounded-full px-10 py-6 hover:bg-white/10"
                data-testid="hero-demo-btn"
              >
                <Play className="w-5 h-5 ml-2" />
                شاهد العرض
              </Button>
            </motion.div>
          </motion.div>

          {/* Hero Image */}
          <motion.div 
            className="mt-16 md:mt-24 relative"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div className="relative max-w-5xl mx-auto">
              <div className="absolute inset-0 bg-gradient-to-t from-[#020408] via-transparent to-transparent z-10" />
              <img 
                src="https://images.unsplash.com/photo-1680992046617-e2e35451bcdb?crop=entropy&cs=srgb&fm=jpg&q=85&w=1920"
                alt="DroidBox Dashboard"
                className="w-full rounded-2xl border border-white/10 shadow-2xl"
              />
              {/* Floating Phone Mockup */}
              <motion.div 
                className="absolute -right-10 top-1/2 -translate-y-1/2 hidden lg:block animate-float"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                <img 
                  src="https://images.pexels.com/photos/26109750/pexels-photo-26109750.png?w=400"
                  alt="Mobile App"
                  className="w-48 rounded-3xl shadow-2xl"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 md:py-32">
        <div className="section-container">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              كل ما تحتاجه
            </h2>
            <p className="text-[#94A3B8] text-lg max-w-2xl mx-auto">
              منصة متكاملة توفر لك جهاز أندرويد افتراضي بكامل المميزات
            </p>
          </motion.div>

          <div className="bento-grid">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className={`feature-card group relative overflow-hidden ${feature.large ? 'feature-large' : ''} ${feature.tall ? 'feature-tall' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`feature-card-${index}`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#00FF94]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-[#00FF94]/10 flex items-center justify-center mb-6 group-hover:bg-[#00FF94]/20 transition-colors">
                    <feature.icon className="w-7 h-7 text-[#00FF94]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                  <p className="text-[#94A3B8]">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 md:py-32 bg-[#0B0F17]/50">
        <div className="section-container">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              كيف يعمل
            </h2>
            <p className="text-[#94A3B8] text-lg max-w-2xl mx-auto">
              ثلاث خطوات بسيطة للبدء
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                className="relative"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                data-testid={`step-${index}`}
              >
                <div className="text-8xl font-black text-[#00FF94]/10 absolute -top-8 right-0">
                  {step.number}
                </div>
                <div className="relative z-10 pt-8">
                  <h3 className="text-2xl font-bold text-white mb-3">{step.title}</h3>
                  <p className="text-[#94A3B8]">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -left-4 w-8 h-0.5 bg-gradient-to-r from-[#00FF94]/50 to-transparent" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 md:py-32">
        <div className="section-container">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              خطط بسيطة وشفافة
            </h2>
            <p className="text-[#94A3B8] text-lg max-w-2xl mx-auto">
              اختر الخطة المناسبة لاحتياجاتك
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={index}
                className={`pricing-card ${plan.featured ? 'featured border-[#00FF94]/50' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`pricing-card-${index}`}
              >
                {plan.featured && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 rounded-full bg-[#00FF94] text-black text-sm font-bold">
                      الأكثر شعبية
                    </span>
                  </div>
                )}
                <div className="text-center mb-8">
                  <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-[#94A3B8] text-sm mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-5xl font-black text-white">${plan.price}</span>
                    <span className="text-[#94A3B8]">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-[#94A3B8]">
                      <Check className="w-5 h-5 text-[#00FF94] flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link to="/register">
                  <Button 
                    className={`w-full rounded-full py-6 font-bold ${
                      plan.featured 
                        ? 'bg-[#00FF94] text-black hover:shadow-[0_0_20px_rgba(0,255,148,0.4)]' 
                        : 'bg-white/5 text-white border border-white/10 hover:bg-white/10'
                    }`}
                    data-testid={`pricing-btn-${index}`}
                  >
                    ابدأ الآن
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 md:py-32 bg-[#0B0F17]/50">
        <div className="section-container">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              الأسئلة الشائعة
            </h2>
            <p className="text-[#94A3B8] text-lg max-w-2xl mx-auto">
              إجابات على أكثر الأسئلة شيوعاً
            </p>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                className="glass rounded-xl overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`faq-item-${index}`}
              >
                <button
                  className="w-full px-6 py-5 flex items-center justify-between text-right"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  <span className="text-lg font-semibold text-white">{faq.question}</span>
                  <ChevronDown className={`w-5 h-5 text-[#94A3B8] transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-5">
                    <p className="text-[#94A3B8]">{faq.answer}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32">
        <div className="section-container">
          <motion.div 
            className="relative rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#00FF94]/20 to-[#6366F1]/20" />
            <div className="relative z-10 text-center py-16 md:py-24 px-6">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
                جاهز للبدء؟
              </h2>
              <p className="text-[#94A3B8] text-lg mb-10 max-w-2xl mx-auto">
                انضم لآلاف المستخدمين واحصل على جهاز أندرويد في السحابة
              </p>
              <Link to="/register">
                <Button 
                  className="bg-[#00FF94] text-black font-bold text-lg rounded-full px-12 py-6 hover:shadow-[0_0_30px_rgba(0,255,148,0.4)] transition-all hover:scale-105"
                  data-testid="cta-final-btn"
                >
                  ابدأ تجربتك المجانية
                  <ArrowRight className="w-5 h-5 mr-2" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5">
        <div className="section-container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#00FF94] flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-black" />
              </div>
              <span className="text-xl font-bold text-white">DroidBox</span>
            </div>
            <div className="flex items-center gap-8">
              <a href="#" className="text-[#94A3B8] hover:text-white transition-colors">الخصوصية</a>
              <a href="#" className="text-[#94A3B8] hover:text-white transition-colors">الشروط</a>
              <a href="#" className="text-[#94A3B8] hover:text-white transition-colors">الدعم</a>
            </div>
            <p className="text-[#64748B] text-sm">
              © 2024 DroidBox. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
