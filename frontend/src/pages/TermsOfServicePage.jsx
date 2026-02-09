import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FileText, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

export default function TermsOfServicePage() {
  return (
    <>
      <Helmet>
        <title>Terms of Service - Clodex</title>
        <meta name="description" content="Terms of Service for Clodex software download platform" />
      </Helmet>

      <Navbar />

      <main className="min-h-screen bg-[var(--background)] pt-24 pb-16">
        <div className="section-container">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-[var(--text-primary)]">Terms of Service</h1>
                <p className="text-[var(--text-secondary)]">Last updated: January 2026</p>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none">
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)] space-y-6">
                
                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">1. Acceptance of Terms</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>By accessing and using Clodex ("the Website"), you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our website.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">2. Description of Service</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>Clodex provides a platform for users to discover and download software. We aggregate download links from various sources and do not host any software files directly on our servers.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    3. Permitted Use
                  </h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>You may use the Website for:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Browsing and searching for software</li>
                      <li>Downloading software for personal use</li>
                      <li>Submitting software requests</li>
                      <li>Leaving comments and feedback</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    4. Prohibited Activities
                  </h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>You agree NOT to:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Use the Website for any illegal purpose</li>
                      <li>Distribute malware or harmful software</li>
                      <li>Attempt to gain unauthorized access to our systems</li>
                      <li>Scrape or harvest data from the Website</li>
                      <li>Post spam, offensive, or inappropriate content</li>
                      <li>Impersonate others or provide false information</li>
                      <li>Circumvent any security measures</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">5. Intellectual Property</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>The Website's design, logo, and original content are owned by Clodex. Software listed on this website belongs to their respective owners and is subject to their licensing terms.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                    6. Disclaimer of Warranties
                  </h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>THE WEBSITE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. We do not guarantee:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>The accuracy or completeness of software information</li>
                      <li>That download links will always be available or functional</li>
                      <li>That software is free from viruses or malware</li>
                      <li>Compatibility with your system</li>
                    </ul>
                    <p className="font-medium">Always scan downloaded files with antivirus software before installation.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">7. Limitation of Liability</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>Clodex shall not be liable for any direct, indirect, incidental, or consequential damages arising from your use of the Website or any software downloaded through it.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">8. User Comments</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>Comments submitted to the Website are subject to moderation. We reserve the right to remove any content that violates these terms or is deemed inappropriate.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">9. Changes to Terms</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>We reserve the right to modify these Terms of Service at any time. Continued use of the Website after changes constitutes acceptance of the new terms.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">10. Contact</h2>
                  <div className="text-[var(--text-secondary)]">
                    <p>For questions about these Terms of Service, contact us at:</p>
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
