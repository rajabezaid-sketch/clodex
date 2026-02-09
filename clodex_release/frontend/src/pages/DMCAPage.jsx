import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { AlertTriangle, Mail, FileWarning, Scale } from 'lucide-react';

export default function DMCAPage() {
  return (
    <>
      <Helmet>
        <title>DMCA Policy - Clodex</title>
        <meta name="description" content="DMCA Copyright Policy for Clodex software download platform" />
      </Helmet>

      <Navbar />

      <main className="min-h-screen bg-[var(--background)] pt-24 pb-16">
        <div className="section-container">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                <Scale className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-[var(--text-primary)]">DMCA Policy</h1>
                <p className="text-[var(--text-secondary)]">Digital Millennium Copyright Act Notice</p>
              </div>
            </div>

            {/* Alert Box */}
            <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 mb-6 flex gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-500 flex-shrink-0" />
              <div>
                <p className="font-medium text-[var(--text-primary)]">Important Notice</p>
                <p className="text-sm text-[var(--text-secondary)]">
                  Clodex respects the intellectual property rights of others. If you believe your copyrighted work has been infringed, please follow the procedure outlined below.
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none">
              <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)] space-y-6">
                
                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">About Our Service</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>Clodex is a software discovery platform that provides information about various software applications. We do not host any software files on our servers. All download links redirect to official sources or third-party hosting services.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <FileWarning className="w-5 h-5 text-red-500" />
                    Filing a DMCA Complaint
                  </h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>If you are a copyright owner or authorized agent and believe that content on our website infringes your copyright, you may submit a DMCA takedown notice containing:</p>
                    <ol className="list-decimal list-inside space-y-2 ml-4">
                      <li><strong>Identification</strong> of the copyrighted work you claim has been infringed</li>
                      <li><strong>URL(s)</strong> of the allegedly infringing material on our website</li>
                      <li><strong>Your contact information</strong> (name, address, email, phone number)</li>
                      <li><strong>A statement</strong> that you have a good faith belief that the use is not authorized by the copyright owner, its agent, or the law</li>
                      <li><strong>A statement</strong> that the information in the notice is accurate, under penalty of perjury</li>
                      <li><strong>Your physical or electronic signature</strong></li>
                    </ol>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-[var(--primary)]" />
                    Contact for DMCA Notices
                  </h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>Please send DMCA takedown notices to:</p>
                    <div className="p-4 rounded-lg bg-[var(--background)] mt-3">
                      <p><strong>Email:</strong> <span className="text-[var(--primary)]">dmca@clodex.net</span></p>
                      <p><strong>Subject Line:</strong> DMCA Takedown Request</p>
                    </div>
                    <p className="text-sm">We will respond to valid DMCA notices within 48-72 business hours.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Our Response Process</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>Upon receiving a valid DMCA notice, we will:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Review the complaint for completeness</li>
                      <li>Remove or disable access to the allegedly infringing content</li>
                      <li>Notify the content provider (if applicable)</li>
                      <li>Document the complaint for our records</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Counter-Notification</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>If you believe your content was wrongly removed, you may file a counter-notification containing:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Identification of the removed material and its former location</li>
                      <li>A statement under penalty of perjury that you believe the material was removed by mistake</li>
                      <li>Your name, address, and phone number</li>
                      <li>Consent to jurisdiction of federal court</li>
                      <li>Your physical or electronic signature</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Repeat Infringers</h2>
                  <div className="text-[var(--text-secondary)] space-y-3">
                    <p>In accordance with the DMCA, we maintain a policy of terminating access for users who are repeat copyright infringers.</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">False Claims Warning</h2>
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                    <p className="text-[var(--text-secondary)]">
                      <strong className="text-red-500">Warning:</strong> Filing a false DMCA notice is perjury. Under 17 U.S.C. § 512(f), you may be liable for damages, including attorney's fees, if you knowingly misrepresent that material is infringing.
                    </p>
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
