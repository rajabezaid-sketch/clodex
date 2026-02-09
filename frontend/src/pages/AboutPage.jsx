import { Helmet } from 'react-helmet-async';
import { Shield, Download, Users, Award, Globe, Heart, CheckCircle, Sparkles, Clock, Star, Zap, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function AboutPage() {
  const stats = [
    { value: '10,000+', label: 'Software Apps' },
    { value: '5M+', label: 'Downloads' },
    { value: '50K+', label: 'Happy Users' },
    { value: '99.9%', label: 'Uptime' },
  ];

  const timeline = [
    { year: '2020', title: 'Founded', description: 'CloDex was established with a mission to provide safe software downloads.' },
    { year: '2021', title: 'Growth', description: 'Reached 1 million downloads and expanded our software library.' },
    { year: '2022', title: 'Community', description: 'Launched user reviews and software request features.' },
    { year: '2023', title: 'Innovation', description: 'Introduced AI-powered descriptions and enhanced security scanning.' },
    { year: '2024', title: 'Global', description: 'Expanded to serve users in over 150 countries worldwide.' },
  ];

  return (
    <>
      <Helmet>
        <title>About Us - CloDex.net | Trusted Software Download Platform</title>
        <meta name="description" content="Learn about CloDex.net - your trusted source for quality software downloads since 2020. Discover our mission to provide safe, fast, and reliable software to millions of users worldwide." />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content="About CloDex.net - Trusted Software Download Platform" />
        <meta property="og:description" content="Your trusted destination for discovering and downloading quality software. Safe, reliable, and always free." />
        <link rel="canonical" href="https://clodex.net/about" />
      </Helmet>

      <Navbar />

      <main className="min-h-screen bg-[var(--background)] pt-24 pb-16">
        <div className="section-container">
          {/* Hero Section */}
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Trusted Since 2020
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-[var(--text-primary)] mb-6">
              About <span className="text-[var(--primary)]">CloDex</span><span className="text-[var(--accent)]">.net</span>
            </h1>
            <p className="text-lg text-[var(--text-secondary)] max-w-3xl mx-auto leading-relaxed">
              Your trusted destination for discovering and downloading quality software. 
              We are committed to providing <span className="text-[var(--primary)] font-medium">safe</span>, <span className="text-[var(--accent)] font-medium">reliable</span>, and up-to-date software for everyone around the world.
            </p>
          </motion.div>

          {/* Stats Section */}
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {stats.map((stat, index) => (
              <div key={index} className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)] text-center">
                <p className="text-3xl md:text-4xl font-black bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] bg-clip-text text-transparent mb-2">
                  {stat.value}
                </p>
                <p className="text-sm text-[var(--text-muted)] font-medium">{stat.label}</p>
              </div>
            ))}
          </motion.div>

          {/* Mission Section */}
          <motion.div 
            className="max-w-4xl mx-auto mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="relative p-8 md:p-12 rounded-3xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-highlight)] border border-[var(--border-color)] overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/5 rounded-full blur-3xl" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center">
                    <Target className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-[var(--text-primary)]">Our Mission</h2>
                    <p className="text-sm text-[var(--text-muted)]">What drives us every day</p>
                  </div>
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed mb-4 text-lg">
                  At CloDex.net, we believe everyone deserves access to quality software. Our mission is to 
                  create a <strong className="text-[var(--text-primary)]">safe, user-friendly platform</strong> where users can discover, download, and use 
                  software without worrying about security threats or misleading information.
                </p>
                <p className="text-[var(--text-secondary)] leading-relaxed text-lg">
                  We carefully curate our software library, providing detailed descriptions, system 
                  requirements, and direct download links to ensure a <strong className="text-[var(--text-primary)]">seamless experience</strong> for our users worldwide.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Values Grid */}
          <div className="mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] text-center mb-10">
              Why Choose <span className="text-[var(--primary)]">CloDex</span>?
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: Shield, color: 'green', title: 'Security First', desc: 'All software is virus-scanned and verified. We prioritize your security above everything else.' },
                { icon: Zap, color: 'yellow', title: 'Lightning Fast', desc: 'Multiple high-speed download mirrors ensure you get your software quickly, every time.' },
                { icon: Users, color: 'purple', title: 'Community Driven', desc: 'Request software, leave reviews, and help others make informed decisions.' },
                { icon: Award, color: 'blue', title: 'Quality Content', desc: 'Detailed descriptions, screenshots, and system requirements for every listing.' },
                { icon: Clock, color: 'cyan', title: 'Always Updated', desc: 'Latest versions and new releases - never miss an important software update.' },
                { icon: Heart, color: 'red', title: 'Forever Free', desc: 'CloDex.net is and will always be completely free. No hidden fees, ever.' },
              ].map((item, index) => (
                <motion.div 
                  key={index}
                  className="group p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)] hover:border-[var(--primary)]/30 transition-all"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <div className={`w-12 h-12 rounded-xl bg-${item.color}-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <item.icon className={`w-6 h-6 text-${item.color}-500`} />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{item.title}</h3>
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] text-center mb-10">
              Our Journey
            </h2>
            <div className="max-w-3xl mx-auto">
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[var(--primary)] via-[var(--accent)] to-[var(--primary)]" />
                {timeline.map((item, index) => (
                  <motion.div 
                    key={index}
                    className="relative pl-20 pb-8 last:pb-0"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <div className="absolute left-4 w-8 h-8 rounded-full bg-[var(--surface)] border-2 border-[var(--primary)] flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-[var(--primary)]" />
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                      <span className="text-xs font-bold text-[var(--primary)] bg-[var(--primary)]/10 px-2 py-1 rounded">{item.year}</span>
                      <h3 className="text-lg font-bold text-[var(--text-primary)] mt-2">{item.title}</h3>
                      <p className="text-sm text-[var(--text-secondary)]">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="mb-16 p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)]">
            <h2 className="text-xl font-bold text-[var(--text-primary)] text-center mb-6">
              Trusted By Millions
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-6">
              {['100% Safe Downloads', 'No Malware Guarantee', 'SSL Encrypted', 'DMCA Compliant', '24/7 Support'].map((badge, index) => (
                <div key={index} className="flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface-highlight)] border border-[var(--border-color)]">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-medium text-[var(--text-secondary)]">{badge}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Contact CTA */}
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="relative p-10 rounded-3xl bg-gradient-to-br from-[var(--primary)]/10 to-[var(--accent)]/10 border border-[var(--border-color)] overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
              <div className="relative z-10">
                <Star className="w-12 h-12 text-[var(--primary)] mx-auto mb-4" />
                <h2 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] mb-4">
                  Have Questions or Feedback?
                </h2>
                <p className="text-[var(--text-secondary)] mb-8 max-w-lg mx-auto">
                  We love hearing from our users. Whether you have a question, feedback, or 
                  just want to say hello, our team is here to help.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <a 
                    href="/contact" 
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white font-semibold hover:opacity-90 transition-opacity shadow-lg"
                  >
                    Contact Us
                  </a>
                  <a 
                    href="/request" 
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[var(--surface)] text-[var(--text-primary)] font-semibold border border-[var(--border-color)] hover:border-[var(--primary)] transition-colors"
                  >
                    Request Software
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </>
  );
}
