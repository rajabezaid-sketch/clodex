import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Send, CheckCircle, AlertCircle, FileQuestion, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { publicAPI } from '../services/api';

export default function RequestPage() {
  const [formData, setFormData] = useState({
    software_name: '',
    requester_name: '',
    email: '',
    description: '',
    official_url: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.software_name.trim()) {
      toast.error('Please enter the software name');
      return;
    }

    setIsSubmitting(true);
    try {
      await publicAPI.createRequest(formData);
      setIsSubmitted(true);
      toast.success('Your request has been submitted successfully!');
    } catch (error) {
      console.error('Error submitting request:', error);
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewRequest = () => {
    setIsSubmitted(false);
    setFormData({
      software_name: '',
      requester_name: '',
      email: '',
      description: '',
      official_url: ''
    });
  };

  return (
    <>
      <Helmet>
        <title>Request Software - Clodex</title>
        <meta name="description" content="Request software to be added to Clodex. We'll review your request and add it to our collection." />
      </Helmet>

      <Navbar />

      <main className="min-h-screen bg-[var(--background)] pt-24 pb-16">
        <div className="section-container">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] mb-6">
              <FileQuestion className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4">
              Request Software
            </h1>
            <p className="text-[var(--text-secondary)] max-w-lg mx-auto">
              Can't find the software you're looking for? Submit a request and we'll try to add it to our collection.
            </p>
          </div>

          {/* Form Container */}
          <div className="max-w-2xl mx-auto">
            {isSubmitted ? (
              /* Success Message */
              <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl p-8 text-center" data-testid="request-success">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--success)]/10 mb-6">
                  <CheckCircle className="w-8 h-8 text-[var(--success)]" />
                </div>
                <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-3">
                  Request Submitted!
                </h2>
                <p className="text-[var(--text-secondary)] mb-6">
                  Thank you for your request. We'll review it and try to add the software as soon as possible.
                </p>
                <Button onClick={handleNewRequest} className="gap-2" data-testid="new-request-btn">
                  <Send className="w-4 h-4" />
                  Submit Another Request
                </Button>
              </div>
            ) : (
              /* Request Form */
              <form onSubmit={handleSubmit} className="bg-[var(--surface)] border border-[var(--border-color)] rounded-2xl p-6 sm:p-8" data-testid="request-form">
                <div className="space-y-6">
                  {/* Software Name - Required */}
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Software Name <span className="text-[var(--error)]">*</span>
                    </label>
                    <Input
                      type="text"
                      name="software_name"
                      value={formData.software_name}
                      onChange={handleChange}
                      placeholder="e.g., Adobe Photoshop, Visual Studio Code"
                      className="w-full h-12"
                      required
                      data-testid="software-name-input"
                    />
                  </div>

                  {/* Your Name */}
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Your Name
                    </label>
                    <Input
                      type="text"
                      name="requester_name"
                      value={formData.requester_name}
                      onChange={handleChange}
                      placeholder="Optional"
                      className="w-full h-12"
                      data-testid="requester-name-input"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Optional - We'll notify you when added"
                      className="w-full h-12"
                      data-testid="email-input"
                    />
                  </div>

                  {/* Official URL */}
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Official Website URL
                    </label>
                    <Input
                      type="url"
                      name="official_url"
                      value={formData.official_url}
                      onChange={handleChange}
                      placeholder="https://example.com"
                      className="w-full h-12"
                      data-testid="url-input"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Additional Details
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Tell us more about this software or why you need it..."
                      className="w-full h-32 px-4 py-3 rounded-xl border border-[var(--border-color)] bg-[var(--background)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                      data-testid="description-input"
                    />
                  </div>

                  {/* Info Box */}
                  <div className="flex gap-3 p-4 rounded-xl bg-[var(--info)]/10 border border-[var(--info)]/20">
                    <AlertCircle className="w-5 h-5 text-[var(--info)] flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-[var(--text-secondary)]">
                      We review all requests and prioritize popular software. Please note that we can only add software that has legal free versions or trials.
                    </p>
                  </div>

                  {/* Submit Button */}
                  <Button 
                    type="submit" 
                    className="w-full h-12 gap-2 text-base"
                    disabled={isSubmitting}
                    data-testid="submit-request-btn"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Submit Request
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
