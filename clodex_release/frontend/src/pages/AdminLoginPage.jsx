import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Shield, Smartphone, KeyRound, RefreshCw, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Checkbox } from '../components/ui/checkbox';
import { adminAPI } from '../services/api';
import { toast } from 'sonner';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('credentials'); // 'credentials', '2fa'
  const [rememberDevice, setRememberDevice] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const [twoFAData, setTwoFAData] = useState({
    methods: [],
    selectedMethod: '',
    otpCode: '',
    emailHint: ''
  });
  
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    // Check for saved device token
    const deviceToken = localStorage.getItem('clodex_device_token');
    if (deviceToken) {
      setRememberDevice(true);
    }
  }, []);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const deviceToken = localStorage.getItem('clodex_device_token');
      const response = await adminAPI.login(
        formData.email, 
        formData.password, 
        rememberDevice,
        deviceToken
      );
      
      // Check if 2FA is required
      if (response.requires_2fa) {
        setTwoFAData({
          methods: response.methods,
          selectedMethod: response.methods[0],
          otpCode: '',
          emailHint: response.email_hint
        });
        setStep('2fa');
        if (response.methods.includes('email')) {
          setResendCooldown(60);
        }
        toast.info('Verification code required');
      } else {
        // Login successful without 2FA
        completeLogin(response);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handle2FASubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await adminAPI.verify2FA(
        formData.email,
        twoFAData.otpCode,
        twoFAData.selectedMethod,
        rememberDevice
      );
      completeLogin(response);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const completeLogin = (response) => {
    localStorage.setItem('adminToken', response.token);
    localStorage.setItem('admin', JSON.stringify(response.admin));
    
    if (response.device_token) {
      localStorage.setItem('clodex_device_token', response.device_token);
    }
    
    toast.success('Login successful!');
    navigate('/cp-admin-2024');
  };

  const handleResendOTP = async () => {
    if (resendCooldown > 0) return;
    
    try {
      await adminAPI.resendOTP(formData.email);
      setResendCooldown(60);
      toast.success('Verification code sent');
    } catch (error) {
      toast.error('Failed to resend code');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-6">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden opacity-5">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-[var(--primary)] to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-[#06B6D4] to-transparent rounded-full blur-3xl" />
      </div>

      <motion.div 
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 bg-gradient-to-br from-[#3B82F6] to-[#06B6D4] rounded-2xl rotate-6"></div>
            <div className="absolute inset-0 bg-[var(--surface)] rounded-2xl flex items-center justify-center border border-[var(--border-color)]">
              <Shield className="w-8 h-8 text-[#3B82F6]" />
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border-color)] shadow-xl">
          <AnimatePresence mode="wait">
            {step === 'credentials' ? (
              <motion.div
                key="credentials"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <div className="text-center mb-8">
                  <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Secure Access</h1>
                  <p className="text-[var(--text-secondary)]">Enter your credentials to continue</p>
                </div>

                <form onSubmit={handleCredentialsSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[var(--text-secondary)]">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="pl-10 h-12 bg-[var(--background)]"
                        data-testid="admin-email-input"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-[var(--text-secondary)]">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="pl-10 pr-10 h-12 bg-[var(--background)]"
                        data-testid="admin-password-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember"
                      checked={rememberDevice}
                      onCheckedChange={setRememberDevice}
                    />
                    <label
                      htmlFor="remember"
                      className="text-sm text-[var(--text-secondary)] cursor-pointer"
                    >
                      Remember this device
                    </label>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl py-6 font-bold text-base"
                    data-testid="admin-login-btn"
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="2fa"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="text-center mb-8">
                  <div className="w-16 h-16 rounded-full bg-[var(--primary)]/10 flex items-center justify-center mx-auto mb-4">
                    <KeyRound className="w-8 h-8 text-[var(--primary)]" />
                  </div>
                  <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Two-Factor Authentication</h1>
                  <p className="text-[var(--text-secondary)]">
                    {twoFAData.selectedMethod === 'email' 
                      ? `Enter the code sent to ${twoFAData.emailHint}`
                      : 'Enter the code from your authenticator app'}
                  </p>
                </div>

                {/* Method Selection */}
                {twoFAData.methods.length > 1 && (
                  <div className="flex gap-2 mb-6">
                    {twoFAData.methods.map((method) => (
                      <button
                        key={method}
                        onClick={() => setTwoFAData({ ...twoFAData, selectedMethod: method })}
                        className={`flex-1 py-3 px-4 rounded-xl border transition-colors flex items-center justify-center gap-2 ${
                          twoFAData.selectedMethod === method
                            ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]'
                            : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]'
                        }`}
                      >
                        {method === 'email' ? <Mail className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                        {method === 'email' ? 'Email' : 'Authenticator'}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handle2FASubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[var(--text-secondary)]">Verification Code</Label>
                    <Input
                      type="text"
                      placeholder="000000"
                      value={twoFAData.otpCode}
                      onChange={(e) => setTwoFAData({ ...twoFAData, otpCode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                      className="h-14 text-center text-2xl tracking-[0.5em] font-mono bg-[var(--background)]"
                      maxLength={6}
                      required
                      data-testid="otp-input"
                    />
                  </div>

                  {twoFAData.selectedMethod === 'email' && (
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={resendCooldown > 0}
                        className={`text-sm flex items-center gap-1 mx-auto ${
                          resendCooldown > 0 
                            ? 'text-[var(--text-muted)]' 
                            : 'text-[var(--primary)] hover:underline'
                        }`}
                      >
                        <RefreshCw className="w-4 h-4" />
                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember2fa"
                      checked={rememberDevice}
                      onCheckedChange={setRememberDevice}
                    />
                    <label
                      htmlFor="remember2fa"
                      className="text-sm text-[var(--text-secondary)] cursor-pointer"
                    >
                      Trust this device for 30 days
                    </label>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading || twoFAData.otpCode.length !== 6}
                    className="w-full rounded-xl py-6 font-bold text-base"
                    data-testid="verify-btn"
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Verify & Sign In
                      </>
                    )}
                  </Button>

                  <button
                    type="button"
                    onClick={() => setStep('credentials')}
                    className="w-full text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    ← Back to login
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 pt-6 border-t border-[var(--border-color)] text-center">
            <p className="text-xs text-[var(--text-muted)]">
              This is a secure admin area. Unauthorized access is prohibited.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
