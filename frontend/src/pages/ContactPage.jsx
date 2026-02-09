import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Mail, MessageSquare, Send, Loader2, CheckCircle, MapPin, Clock } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { toast } from 'sonner';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    // Simulate form submission (in production, this would send to backend)
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setLoading(false);
    setSubmitted(true);
    toast.success('Message sent successfully! We will get back to you soon.');
  };

  return (
    <>
      <Helmet>
        <title>Contact Us - Clodex</title>
        <meta name="description" content="Get in touch with Clodex team. We are here to help with any questions, feedback, or software requests." />
        <meta name="robots" content="index, follow" />
      </Helmet>

      <Navbar />

      <main className="min-h-screen bg-[var(--background)] pt-24 pb-16">
        <div className="section-container">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4">
              Contact Us
            </h1>
            <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Have a question or feedback? We would love to hear from you. 
              Fill out the form below and we will get back to you as soon as possible.
            </p>
          </div>

          <div className="max-w-5xl mx-auto grid lg:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <Mail className="w-8 h-8 text-[var(--primary)] mb-4" />
                <h3 className="font-bold text-[var(--text-primary)] mb-2">Email Us</h3>
                <p className="text-[var(--text-secondary)] text-sm mb-2">
                  For general inquiries and support
                </p>
                <a href="mailto:support@clodex.net" className="text-[var(--primary)] hover:underline">
                  support@clodex.net
                </a>
              </div>

              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <MessageSquare className="w-8 h-8 text-green-500 mb-4" />
                <h3 className="font-bold text-[var(--text-primary)] mb-2">Software Requests</h3>
                <p className="text-[var(--text-secondary)] text-sm mb-2">
                  Looking for specific software?
                </p>
                <a href="/request" className="text-[var(--primary)] hover:underline">
                  Submit a Request →
                </a>
              </div>

              <div className="p-6 rounded-xl bg-[var(--surface)] border border-[var(--border-color)]">
                <Clock className="w-8 h-8 text-yellow-500 mb-4" />
                <h3 className="font-bold text-[var(--text-primary)] mb-2">Response Time</h3>
                <p className="text-[var(--text-secondary)] text-sm">
                  We typically respond within 24-48 hours during business days.
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)]">
                {submitted ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="w-10 h-10 text-green-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
                      Message Sent!
                    </h3>
                    <p className="text-[var(--text-secondary)] mb-6">
                      Thank you for reaching out. We will get back to you soon.
                    </p>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({ name: '', email: '', subject: '', message: '' });
                      }}
                    >
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                          Name *
                        </label>
                        <Input
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Your name"
                          className="h-12"
                          data-testid="contact-name-input"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                          Email *
                        </label>
                        <Input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="your@email.com"
                          className="h-12"
                          data-testid="contact-email-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                        Subject
                      </label>
                      <Input
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="What is this about?"
                        className="h-12"
                        data-testid="contact-subject-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                        Message *
                      </label>
                      <Textarea
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Write your message here..."
                        rows={6}
                        className="resize-none"
                        data-testid="contact-message-input"
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full h-12 rounded-xl" 
                      disabled={loading}
                      data-testid="contact-submit-btn"
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      ) : (
                        <Send className="w-5 h-5 mr-2" />
                      )}
                      Send Message
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
