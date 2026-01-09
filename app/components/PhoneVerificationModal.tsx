'use client';

import { useState, useEffect, useRef } from 'react';
import { Phone, X, CheckCircle, AlertCircle, Loader2, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

interface PhoneVerificationModalProps {
  onClose: () => void;
  onVerify: (phoneNumber: string) => void;
}

export default function PhoneVerificationModal({ onClose, onVerify }: PhoneVerificationModalProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step === 'otp' && inputRefs.current[0]) {
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  const handleSendOTP = async () => {
    if (!/^\d{10}$/.test(phoneNumber)) {
      setError('Please enter valid 10-digit number');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    // Simulate API call for OTP (replace with actual Firebase)
    try {
      console.log('Sending OTP to:', `+91${phoneNumber}`);
      
      // Mock OTP sending
      setTimeout(() => {
        toast.success(`OTP sent to ${formatPhoneDisplay(phoneNumber)}`);
        setStep('otp');
        startCountdown();
        setLoading(false);
      }, 1500);
    } catch (error) {
      toast.error('Failed to send OTP');
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      setError('Please enter 6-digit OTP');
      return;
    }
    
    setLoading(true);
    
    // For testing, accept any 6-digit OTP
    if (otpString.length === 6) {
      setTimeout(() => {
        onVerify(phoneNumber);
        onClose();
        toast.success('Phone verified successfully!');
        setLoading(false);
      }, 1000);
    } else {
      toast.error('Invalid OTP');
      setError('Invalid OTP');
      setLoading(false);
    }
  };

  const startCountdown = () => {
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError(null);
    
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    
    if (!value && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOTP = () => {
    if (countdown > 0) return;
    handleSendOTP();
  };

  const formatPhoneDisplay = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
    }
    return cleaned;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Phone className="w-6 h-6" />
              Verify Mobile Number
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {step === 'phone' ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Client's Mobile Number
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                    <span className="text-gray-500">🇮🇳 +91</span>
                    <div className="h-6 w-px bg-gray-300"></div>
                  </div>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => {
                      const num = e.target.value.replace(/\D/g, '');
                      if (num.length <= 10) setPhoneNumber(num);
                      setError(null);
                    }}
                    placeholder="9876543210"
                    className="w-full pl-24 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                    maxLength={10}
                  />
                </div>
                {error && (
                  <p className="text-red-500 text-sm mt-2 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" /> {error}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  OTP will be sent to this number for verification
                </p>
              </div>

              <button
                onClick={handleSendOTP}
                disabled={loading || phoneNumber.length !== 10}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  'Send OTP'
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-gray-600">
                  OTP sent to <span className="font-semibold">{formatPhoneDisplay(phoneNumber)}</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter 6-digit OTP
                </label>
                <div className="flex justify-center gap-2 mb-4">
                  {[0,1,2,3,4,5].map((i) => (
                    <input
                      key={i}
                      ref={el => { inputRefs.current[i] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={otp[i]}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      className="w-12 h-12 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                      disabled={loading}
                    />
                  ))}
                </div>
                {error && (
                  <p className="text-red-500 text-sm text-center flex items-center justify-center">
                    <AlertCircle className="w-4 h-4 mr-1" /> {error}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleVerifyOTP}
                  disabled={loading || otp.join('').length !== 6}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-medium hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify OTP'
                  )}
                </button>
                
                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-gray-500">
                      Resend OTP in <span className="font-semibold text-blue-600">{countdown}s</span>
                    </p>
                  ) : (
                    <button
                      onClick={handleResendOTP}
                      disabled={loading}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
                
                <button
                  onClick={() => setStep('phone')}
                  className="w-full text-gray-600 hover:text-gray-800 font-medium py-2"
                >
                  Change Number
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}