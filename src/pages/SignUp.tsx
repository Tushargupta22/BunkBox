import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { useToast } from '../context/ToastContext';
import { FoodDoodleBg } from '../components/bunkbox/FoodDoodleBg';
import { ThemeToggle } from '../components/bunkbox/ThemeToggle';
import { ToastNotification } from '../components/bunkbox/ToastNotification';

export const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useStudent();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!agreed) {
      setError('Please accept the Terms & Conditions to create your account.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanedPhone = phone.replace(/\D/g, '');
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword: password,
        phone: cleanedPhone ? `+91 ${cleanedPhone}` : undefined,
        role: 'student',
      });
      showToast(`Account created! Welcome, ${user.name}`);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#FFFDF5] dark:bg-[#120F0C] text-[#222222] dark:text-[#F5F5F7] font-jakarta antialiased flex items-center justify-center px-4 sm:px-8 py-8 sm:py-10 overflow-x-hidden transition-colors duration-200">
      <FoodDoodleBg idPrefix="signup" strokeColor="#FFB938" className="opacity-[0.18] dark:opacity-[0.10]" />

      {/* Top Navigation Utilities (Desktop only — matches Stitch mobile 1:1) */}
      <div className="hidden lg:flex absolute top-4 inset-x-8 z-20 items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFFFF]/80 dark:bg-[#1B1916] border border-[#EFE9D8] dark:border-[#38332B] text-[13px] font-semibold text-[#222222] dark:text-[#F5F5F7]"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">chevron_left</span>
          <span>Home</span>
        </Link>
        <ThemeToggle compact />
      </div>

      {/* Responsive Container: Direct on cream canvas on Mobile, Two-Column Card on Laptop */}
      <main className="relative z-10 w-full max-w-[430px] lg:max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-center">
        {/* Brand + 3D Illustration */}
        <section className="lg:col-span-5 flex flex-col items-center text-center lg:items-start lg:text-left gap-2.5 lg:gap-6">
          <Link to="/" className="hidden lg:flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#171923] border border-[#FFE8B8] dark:border-[#38332B] p-1 flex items-center justify-center shrink-0">
              <img
                src="/assets/stitch/bunkbox-logo.png"
                alt="BUNKBOX logo"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <span className="font-outfit font-extrabold text-[22px] tracking-tight text-[#222222] dark:text-[#F5F5F7]">
              BUNKBOX
            </span>
          </Link>

          <div className="w-40 h-28 lg:w-full lg:max-w-sm lg:h-64 rounded-2xl lg:rounded-3xl overflow-hidden shadow-[0_10px_28px_-8px_rgba(244,123,32,0.22)] border border-[#FFE8B8] dark:border-[#38332B] bg-[#FFFDF5] dark:bg-[#1B1916]">
            <img
              src="/assets/stitch/auth-3d-food-hero.jpg"
              alt="3D burger, fries and drink illustration"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-1 lg:gap-2">
            <h1 className="font-outfit font-extrabold text-[26px] lg:text-[36px] leading-tight tracking-tight text-[#222222] dark:text-[#F5F5F7]">
              Create Your Account
            </h1>
            <p className="text-[13px] lg:text-[15px] text-[#555555] dark:text-[#A3A3A3]">
              Join BunkBox and enjoy food on your campus.
            </p>
          </div>
        </section>

        {/* Registration Card (Borderless on mobile, elevated card on laptop) */}
        <section className="lg:col-span-7 lg:rounded-3xl lg:bg-[#FFFFFF] lg:dark:bg-[#1B1916] lg:border lg:border-[#EFE9D8] lg:dark:border-[#38332B] lg:shadow-[0_24px_60px_-16px_rgba(34,34,34,0.08)] lg:dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.6)] p-0 lg:p-8 flex flex-col gap-3.5 lg:gap-5">
          {error && (
            <div role="alert" className="p-3 rounded-2xl bg-berry-soft text-berry-on-soft text-[13px] font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-name" className="font-semibold text-[13px] text-[#222222] dark:text-[#F5F5F7]">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  autoComplete="name"
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#24211D] border border-[#E6E0D0] dark:border-[#38332B] text-[14px] text-[#222222] dark:text-[#F5F5F7] placeholder-[#6E6A60] dark:placeholder-[#98989D] focus:border-[#F47B20] focus:ring-2 focus:ring-[#FFB938]/30 focus:outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-phone" className="font-semibold text-[13px] text-[#222222] dark:text-[#F5F5F7]">
                  Mobile Number
                </label>
                <div className="flex items-center gap-2 px-4 py-1 rounded-2xl bg-[#FFFFFF] dark:bg-[#24211D] border border-[#E6E0D0] dark:border-[#38332B] focus-within:border-[#F47B20] focus-within:ring-2 focus-within:ring-[#FFB938]/30">
                  <span className="font-semibold text-[13px] text-[#555555] dark:text-[#A3A3A3] pr-2.5 border-r border-[#E6E0D0] dark:border-[#38332B] shrink-0">
                    +91
                  </span>
                  <input
                    id="signup-phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98290 44120"
                    className="w-full min-h-[40px] bg-transparent border-none p-0 text-[14px] text-[#222222] dark:text-[#F5F5F7] placeholder-[#6E6A60] dark:placeholder-[#98989D] focus:outline-none focus:ring-0 tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-email" className="font-semibold text-[13px] text-[#222222] dark:text-[#F5F5F7]">
                College Email
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav.cse@jecrc.ac.in"
                autoComplete="email"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#24211D] border border-[#E6E0D0] dark:border-[#38332B] text-[14px] text-[#222222] dark:text-[#F5F5F7] placeholder-[#6E6A60] dark:placeholder-[#98989D] focus:border-[#F47B20] focus:ring-2 focus:ring-[#FFB938]/30 focus:outline-none"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-password" className="font-semibold text-[13px] text-[#222222] dark:text-[#F5F5F7]">
                Password
              </label>
              <div className="flex items-center gap-2 px-4 py-1 rounded-2xl bg-[#FFFFFF] dark:bg-[#24211D] border border-[#E6E0D0] dark:border-[#38332B] focus-within:border-[#F47B20] focus-within:ring-2 focus-within:ring-[#FFB938]/30">
                <input
                  id="signup-password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password (min. 6 chars)"
                  autoComplete="new-password"
                  className="w-full min-h-[40px] bg-transparent border-none p-0 text-[14px] text-[#222222] dark:text-[#F5F5F7] placeholder-[#6E6A60] dark:placeholder-[#98989D] focus:outline-none focus:ring-0"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="text-[#555555] dark:text-[#A3A3A3] shrink-0 p-1"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPw ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 rounded border-[#D4CCB8] text-[#F47B20] focus:ring-[#FFB938]"
              />
              <span className="text-[13px] text-[#555555] dark:text-[#A3A3A3]">
                I agree to the <span className="font-semibold text-[#222222] dark:text-[#F5F5F7]">Terms &amp; Conditions</span>
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] py-3 px-5 rounded-2xl bg-gradient-to-r from-[#F47B20] via-[#FFB938] to-[#FFC94F] hover:brightness-95 active:scale-[0.98] disabled:opacity-60 text-[#222222] font-outfit font-bold text-[15px] shadow-[0_10px_24px_-6px_rgba(244,123,32,0.45)] transition-all"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#E8E2D4] dark:bg-[#38332B]" />
            <span className="text-[12px] font-medium text-[#555555] dark:text-[#A3A3A3]">Or sign up with</span>
            <div className="flex-1 h-px bg-[#E8E2D4] dark:bg-[#38332B]" />
          </div>

          <button
            type="button"
            onClick={() => showToast('Google Sign-Up coming soon — please register with email', 'info')}
            className="w-full min-h-[48px] py-2.5 px-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#24211D] hover:bg-[#FAF6EA] dark:hover:bg-[#2C2823] border border-[#E6E0D0] dark:border-[#38332B] font-semibold text-[14px] text-[#222222] dark:text-[#F5F5F7] flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z" />
              <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.14H1.01v3.14C3.05 21.22 7.24 24 12 24z" />
              <path fill="#FBBC05" d="M5.03 14.03c-.25-.74-.39-1.54-.39-2.36s.14-1.62.39-2.36V6.17H1.01C.37 7.45 0 8.88 0 11.67s.37 4.22 1.01 5.5l4.02-3.14z" />
              <path fill="#EA4335" d="M12 4.75c1.79 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.78 1.01 6.83l4.02 3.14c.98-2.95 3.73-5.22 6.97-5.22z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <p className="text-center text-[13px] text-[#555555] dark:text-[#A3A3A3] pt-1">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#B84A00] dark:text-[#FFB938] hover:underline">
              Login
            </Link>
          </p>
        </section>
      </main>

      <ToastNotification />
    </div>
  );
};
