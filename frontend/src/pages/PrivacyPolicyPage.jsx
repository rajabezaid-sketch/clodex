import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Shield, Lock, FileText, Mail } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <>
      <Helmet>
        <title>Privacy Policy - Clodex</title>
        <meta name="description" content="Privacy Policy for Clodex software download platform" />
      </Helmet>

      <Navbar />

      <main className="min-h-screen bg-[var(--background)] pt-24 pb-16">
        <div className="section-container">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-[var(--text-primary)]">Privacy Policy</h1>
                <p className="text-[var(--text-secondary)]">Last updated: January 2026</p>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none">
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)] space-y-6">
                
                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-[var(--primary)]" />
                    Information We Collect
                  </h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>We collect information you provide directly to us, such as when you:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Submit a software request</li>
                      <li>Leave a comment on our website</li>
                      <li>Contact us via email</li>
                      <li>Subscribe to our newsletter</li>
                    </ul>
                    <p>This information may include your name, email address, and any other information you choose to provide.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Automatic Information Collection</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>When you visit our website, we automatically collect certain information, including:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Your IP address and browser type</li>
                      <li>Pages you view and links you click</li>
                      <li>Time spent on pages</li>
                      <li>Referring website address</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Cookies and Tracking</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>We use cookies and similar tracking technologies to:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Remember your preferences</li>
                      <li>Understand how you use our website</li>
                      <li>Improve our services</li>
                      <li>Display relevant advertisements</li>
                    </ul>
                    <p>You can control cookies through your browser settings. However, disabling cookies may affect your experience on our website.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">How We Use Your Information</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>We use the information we collect to:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Provide and improve our services</li>
                      <li>Respond to your requests and inquiries</li>
                      <li>Send you notifications about software you requested</li>
                      <li>Analyze usage patterns to improve user experience</li>
                      <li>Display personalized content and advertisements</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Third-Party Services</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>We may use third-party services that collect, monitor, and analyze information. These include:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Google Analytics for website analytics</li>
                      <li>Google AdSense for advertisements</li>
                      <li>Content delivery networks (CDNs)</li>
                    </ul>
                    <p>These services have their own privacy policies governing how they use your information.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Data Security</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>We implement appropriate security measures to protect your personal information. However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-[var(--primary)]" />
                    Contact Us
                  </h2>
                  <div className="text-[var(--text-secondary)]">
                    <p>If you have any questions about this Privacy Policy, please contact us at:</p>
                    <p className="mt-2 font-medium text-[var(--primary)]">contact@clodex.net</p>
                  </div>
                </section>

              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
