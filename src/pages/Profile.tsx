import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { useOrder } from '../context/OrderContext';
import { useToast } from '../context/ToastContext';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { student, user, isAuthenticated, openEditProfileModal, logout } = useStudent();
  const { orderHistory } = useOrder();
  const { showToast } = useToast();

  const initials = useMemo(() => {
    const parts = (student.name || 'BB').trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'BB';
  }, [student.name]);

  const totalSavings = useMemo(() => {
    let sum = 0;
    for (const o of orderHistory) {
      const m = o.note?.match(/₹(\d+(?:\.\d+)?)/);
      if (m) sum += Number(m[1]);
    }
    return Math.round(sum);
  }, [orderHistory]);

  const handleLogout = async () => {
    await logout();
    showToast('Logged out of BUNKBOX', 'info');
    navigate('/login');
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-gutter-xl">
        <section className="p-gutter-xl rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col items-center text-center gap-gutter-md">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#4843C4] via-[#9D3B98] to-[#D94832] text-[#FFFFFF] font-headline text-headline-lg inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-display-lg" aria-hidden="true">person</span>
          </div>
          <div className="max-w-md flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
              Your BUNKBOX Account
            </h1>
            <p className="text-body-md text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
              Sign in to manage your campus profile, track orders, unlock Meal Pass savings, and view BunkPoints.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            <Link
              to="/login"
              className="px-gutter-xl py-gutter-sm rounded-full bg-orange text-on-orange font-label text-label-lg active:scale-95 transition-transform"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="px-gutter-xl py-gutter-sm rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high border border-redesign-light-border dark:border-redesign-dark-border font-label text-label-lg active:scale-95 transition-transform"
            >
              Create Account
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
        {/* Left Column: Identity, Quick Stats & Log Out */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section
            aria-labelledby="profile-name"
            className="p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-md min-w-0">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={student.name}
                  className="w-16 h-16 rounded-full object-cover shrink-0 border border-redesign-light-border dark:border-redesign-dark-border"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4843C4] via-[#9D3B98] to-[#D94832] text-[#FFFFFF] font-headline text-headline-md inline-flex items-center justify-center shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex items-center gap-gutter-xs flex-wrap">
                  <h1 id="profile-name" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface truncate">
                    {student.name}
                  </h1>
                  <span className="px-gutter-xs py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-[11px] shrink-0">
                    {user?.role === 'admin' ? 'Admin' : user?.role === 'owner' ? 'Owner' : 'Verified'}
                  </span>
                </div>
                <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate">
                  {student.department} · {student.year || 'Campus'}
                </p>
                <p className="font-mono text-mono-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums truncate">
                  {user?.phone || user?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openEditProfileModal}
              className="px-gutter-md py-1.5 rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high border border-redesign-light-border dark:border-redesign-dark-border font-label text-label-sm shrink-0 active:scale-95 transition-transform"
            >
              Edit
            </button>
          </section>

          {/* Quick Stats */}
          <section aria-label="Account summary" className="grid grid-cols-3 gap-gutter-sm">
            <div className="p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col items-center text-center gap-1">
              <span className="font-headline text-headline-md text-indigo-brand dark:text-indigo-bright tabular-nums">
                {student.points}
              </span>
              <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                BunkPoints
              </span>
            </div>
            <div className="p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col items-center text-center gap-1">
              <span className="font-headline text-headline-md text-mint-on-soft dark:text-mint-soft tabular-nums">
                ₹{totalSavings}
              </span>
              <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                Saved
              </span>
            </div>
            <div className="p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col items-center text-center gap-1">
              <span className="font-headline text-headline-md text-apple-blue-brand dark:text-apple-blue-bright tabular-nums">
                {student.dailyRank > 0 ? `#${student.dailyRank}` : student.ordersCount}
              </span>
              <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                {student.dailyRank > 0 ? 'Campus Rank' : 'Orders'}
              </span>
            </div>
          </section>

          <section aria-label="Session action">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-gutter-sm px-gutter-md rounded-xl bg-berry-soft text-berry-on-soft border border-berry-brand/20 font-label text-label-lg flex items-center justify-center gap-gutter-xs active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">logout</span>
              <span>Log Out</span>
            </button>
          </section>
        </div>

        {/* Right Column: Account & Campus Settings */}
        <section aria-labelledby="account-settings-heading" className="lg:col-span-7 flex flex-col gap-gutter-md">
          <h2 id="account-settings-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            Account &amp; Campus
          </h2>

          <div className="rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border divide-y divide-redesign-light-border dark:divide-redesign-dark-border overflow-hidden">
            <button
              type="button"
              onClick={openEditProfileModal}
              className="w-full p-gutter-lg flex items-center justify-between gap-gutter-md text-left hover:bg-redesign-light-surface-low dark:hover:bg-redesign-dark-surface-high/40 transition-colors"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-full bg-indigo-soft text-indigo-on-soft inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">location_on</span>
                </span>
                <div className="min-w-0">
                  <p className="font-title text-title-md">Campus Details &amp; Profile</p>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate">
                    {student.hall} · ID {student.studentId || '—'}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-title-md text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <Link
              to="/track-order"
              className="w-full p-gutter-lg flex items-center justify-between gap-gutter-md text-left hover:bg-redesign-light-surface-low dark:hover:bg-redesign-dark-surface-high/40 transition-colors"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-full bg-apple-blue-soft text-apple-blue-on-soft inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>
                </span>
                <div className="min-w-0">
                  <p className="font-title text-title-md">Orders &amp; Receipts</p>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate">
                    {orderHistory.length} recorded order{orderHistory.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-title-md text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </Link>

            <Link
              to="/rewards-plus"
              className="w-full p-gutter-lg flex items-center justify-between gap-gutter-md text-left hover:bg-redesign-light-surface-low dark:hover:bg-redesign-dark-surface-high/40 transition-colors"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-full bg-mint-soft text-mint-on-soft inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">confirmation_number</span>
                </span>
                <div className="min-w-0">
                  <p className="font-title text-title-md">Meal Pass Subscription</p>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate">
                    {student.isPlusMember ? `${user?.subscription?.plan || 'Meal Pass'} · Active` : 'Not subscribed · View plans'}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-title-md text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </Link>

            <Link
              to="/live-leaderboard"
              className="w-full p-gutter-lg flex items-center justify-between gap-gutter-md text-left hover:bg-redesign-light-surface-low dark:hover:bg-redesign-dark-surface-high/40 transition-colors"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-full bg-berry-soft text-berry-on-soft inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">verified</span>
                </span>
                <div className="min-w-0">
                  <p className="font-title text-title-md">Live Campus Leaderboard</p>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate">
                    See top campus savers &amp; daily standings
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-title-md text-redesign-light-on-variant dark:text-redesign-dark-on-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
