import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { useOrder } from '../context/OrderContext';
import { useToast } from '../context/ToastContext';
import { subscriptionApi, dealsApi, SubscriptionPlan, Reward } from '../services/api';
import { MealPassCard } from '../components/bunkbox/MealPassCard';

const getPlanLimit = (planName: string, planType?: string) => {
  const t = (planType || '').toLowerCase();
  const n = (planName || '').toLowerCase();
  if (t === 'weekly' || n.includes('weekly') || n.includes('snack')) return 7;
  if (t === '3-month' || t === 'semester' || n.includes('3-month') || n.includes('three') || n.includes('semester'))
    return 20;
  return 8;
};

export const RewardsPlus: React.FC = () => {
  const { student, user, isAuthenticated, openAuthModal, refreshUser } = useStudent();
  const { orderHistory } = useOrder();
  const { showToast } = useToast();

  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribingId, setSubscribingId] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      subscriptionApi.getPlans().catch(() => ({ plans: [] })),
      dealsApi.getActiveRewards().catch(() => ({ rewards: [] })),
    ])
      .then(([pRes, rRes]) => {
        if (!mounted) return;
        setPlans(pRes?.plans || []);
        setRewards(rRes?.rewards || []);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const activeSub = user?.subscription;
  const hasActivePass = Boolean(
    student.isPlusMember && activeSub?.isActive && activeSub.endDate && new Date(activeSub.endDate) > new Date()
  );

  const passLimit = useMemo(
    () => getPlanLimit(activeSub?.plan || '', activeSub?.planType),
    [activeSub]
  );

  const redemptions = useMemo(
    () => orderHistory.filter((o) => o.isPlusPriority || (o.note && /savings/i.test(o.note))),
    [orderHistory]
  );

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    if (!isAuthenticated) {
      openAuthModal('login', 'student');
      return;
    }
    const planKey = plan.id || plan.name;
    setSubscribingId(planKey);
    try {
      const res = await subscriptionApi.subscribe(plan.name);
      await refreshUser();
      showToast(res.message || `${plan.name} activated!`);
    } catch (err: any) {
      showToast(err.message || 'Could not activate Meal Pass', 'error');
    } finally {
      setSubscribingId(null);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel your active Meal Pass?')) return;
    setCanceling(true);
    try {
      await subscriptionApi.cancel();
      await refreshUser();
      showToast('Meal Pass cancelled', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to cancel Meal Pass', 'error');
    } finally {
      setCanceling(false);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-xl lg:gap-section">
      {/* Page Title + Active Pass & Perks */}
      <section aria-labelledby="meal-pass-page-title" className="flex flex-col gap-gutter-md">
        <div className="flex items-baseline justify-between gap-gutter-sm">
          <h1 id="meal-pass-page-title" className="font-headline text-headline-lg text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            Your Meal Pass
          </h1>
          <span className="font-mono text-mono-sm text-mint-brand dark:text-mint-soft tabular-nums">
            {hasActivePass ? `ID #${student.studentId || 'PASS'}` : `${student.points} BunkPoints`}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Active Pass Card OR Subscribe Callout (7 cols) */}
          <div className="lg:col-span-7">
            {hasActivePass && activeSub ? (
              <MealPassCard
                planName={activeSub.plan || 'Campus Meal Pass'}
                validTill={student.plusExpiry}
                usedCount={activeSub.subscriptionUsageCount || 0}
                totalLimit={passLimit}
                savingsLabel={passLimit === 7 ? 'Flat ₹10 OFF/day' : '15% OFF up to ₹20'}
                showQrAction
                onShowQr={() => showToast(`Pass ID: ${student.studentId || 'Verified'}`, 'info')}
                primaryActionLabel="Order Meal"
                variant="card"
              />
            ) : (
              <article className="h-full p-gutter-lg rounded-xl bg-gradient-to-br from-[#1C1C1E] via-[#2C2C2E] to-[#141418] text-[#FFFFFF] border border-redesign-dark-border shadow-lg flex flex-col justify-between gap-gutter-md relative overflow-hidden">
                <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-[#FF7A24]/25 blur-2xl" aria-hidden="true" />
                <div className="relative z-10 flex flex-col gap-gutter-xs">
                  <span className="self-start px-gutter-sm py-0.5 rounded-full bg-orange text-on-orange font-label text-label-sm">
                    NO ACTIVE PASS
                  </span>
                  <h2 className="font-headline text-headline-lg text-[#FFFFFF]">
                    Unlock Daily Meal Pass Savings
                  </h2>
                  <p className="text-body-md text-[#A3A3A3] max-w-md">
                    Pick a student plan below to auto-apply instant discounts, milestone bonus coupons, and faster BunkPoints multipliers on every eligible order.
                  </p>
                </div>
                <div className="relative z-10 flex flex-wrap items-center gap-gutter-sm">
                  <a
                    href="#plans-heading"
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-orange text-on-orange font-label text-label-lg active:scale-95 transition-transform"
                  >
                    <span>Explore Plans</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
                  </a>
                  {!isAuthenticated && (
                    <Link
                      to="/login"
                      className="inline-flex items-center px-gutter-lg py-gutter-sm rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-label text-label-lg"
                    >
                      Sign In
                    </Link>
                  )}
                </div>
              </article>
            )}
          </div>

          {/* Pass Perks & Auto-Apply Status (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-md">
            <div className="grid grid-cols-3 gap-gutter-sm">
              <div className="p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col items-center text-center gap-1.5">
                <span className="material-symbols-outlined text-headline-md text-mint-on-soft dark:text-mint-soft" aria-hidden="true">local_shipping</span>
                <span className="font-label text-label-sm">₹0 Fee</span>
              </div>
              <div className="p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col items-center text-center gap-1.5">
                <span className="material-symbols-outlined text-headline-md text-indigo-brand dark:text-indigo-bright" aria-hidden="true">bolt</span>
                <span className="font-label text-label-sm">Priority Prep</span>
              </div>
              <div className="p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col items-center text-center gap-1.5">
                <span className="material-symbols-outlined text-headline-md text-apple-blue-brand dark:text-apple-blue-bright" aria-hidden="true">swap_horiz</span>
                <span className="font-label text-label-sm">1.5x Points</span>
              </div>
            </div>

            <article className="flex-1 p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright">AUTO-APPLY STATUS</span>
                <span
                  className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
                    hasActivePass
                      ? 'bg-mint-soft text-mint-on-soft'
                      : 'bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high text-redesign-light-on-variant dark:text-redesign-dark-on-variant'
                  }`}
                >
                  {hasActivePass ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div>
                <h2 className="font-headline text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                  Campus Dining Eligible
                </h2>
                <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant mt-1">
                  Discounts and milestone coupons calculate automatically in your Cart based on your active Meal Pass and order subtotal.
                </p>
              </div>
              <div className="flex items-center justify-between pt-gutter-xs border-t border-redesign-light-border dark:border-redesign-dark-border text-body-sm">
                <span className="text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                  {hasActivePass ? 'Valid until' : 'BunkPoints balance'}
                </span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {hasActivePass ? student.plusExpiry : `${student.points} pts`}
                </span>
              </div>
              {hasActivePass && (
                <button
                  type="button"
                  disabled={canceling}
                  onClick={handleCancel}
                  className="self-start text-body-sm text-berry-brand dark:text-berry-soft hover:underline disabled:opacity-50"
                >
                  {canceling ? 'Cancelling...' : 'Cancel active pass'}
                </button>
              )}
            </article>
          </div>
        </div>
      </section>

      {/* Available Plans from Backend */}
      <section aria-labelledby="plans-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 id="plans-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            Campus Meal Plans
          </h2>
          <span className="font-label text-label-sm text-indigo-brand dark:text-indigo-bright">
            Student Pricing
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-48 rounded-xl bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border animate-pulse"
              />
            ))}
          </div>
        ) : plans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {plans.map((plan, idx) => {
              const isCurrent =
                hasActivePass &&
                activeSub?.plan &&
                activeSub.plan.toLowerCase() === plan.name.toLowerCase();
              const isBest = idx === plans.length - 1;
              return (
                <article
                  key={plan.id}
                  className={`p-gutter-lg rounded-xl border flex flex-col justify-between gap-gutter-md ${
                    isCurrent
                      ? 'bg-indigo-soft/40 dark:bg-redesign-dark-surface-card border-indigo-brand/40 dark:border-indigo-bright/60'
                      : 'bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border-redesign-light-border dark:border-redesign-dark-border'
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <span
                      className={`font-label text-label-sm ${
                        isCurrent
                          ? 'text-indigo-brand dark:text-indigo-bright'
                          : isBest
                          ? 'text-berry-brand dark:text-berry-soft'
                          : 'text-mint-on-soft dark:text-mint-soft'
                      }`}
                    >
                      {isCurrent ? 'CURRENT PLAN' : isBest ? 'BEST VALUE' : `${plan.durationDays}-DAY PLAN`}
                    </span>
                    <h3 className="font-title text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                      {plan.name}
                    </h3>
                    <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                      {plan.description || `${plan.durationDays} days valid`}
                    </p>
                    {plan.features && plan.features.length > 0 && (
                      <ul className="mt-1 flex flex-col gap-1 text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                        {plan.features.slice(0, 3).map((b, bi) => (
                          <li key={bi} className="flex items-start gap-1.5">
                            <span className="material-symbols-outlined text-body-md text-mint-brand dark:text-mint-soft shrink-0" aria-hidden="true">
                              check_circle
                            </span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-gutter-sm border-t border-redesign-light-border dark:border-redesign-dark-border">
                    <span className="font-headline text-headline-md tabular-nums">₹{plan.price}</span>
                    {isCurrent ? (
                      <span className="px-gutter-md py-gutter-xs rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm">
                        Active
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={subscribingId === (plan.id || plan.name)}
                        onClick={() => handleSubscribe(plan)}
                        className="px-gutter-md py-gutter-xs rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm active:scale-95 transition-transform disabled:opacity-60"
                      >
                        {subscribingId === (plan.id || plan.name) ? 'Activating...' : hasActivePass ? 'Switch' : 'Activate'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border text-center text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
            No Meal Pass plans are currently published by the backend.
          </div>
        )}
      </section>

      {/* Owner-Managed Active Rewards */}
      {rewards.length > 0 && (
        <section aria-labelledby="rewards-heading" className="flex flex-col gap-gutter-md">
          <h2 id="rewards-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            Active Campus Rewards
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {rewards.map((rw) => (
              <div
                key={rw._id}
                className="p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex items-center gap-gutter-md"
              >
                <img
                  src={rw.image || '/assets/stitch/special-campus-thali.jpg'}
                  alt={rw.title}
                  className="w-16 h-16 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-title text-title-sm truncate">{rw.title}</p>
                  <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant line-clamp-1">
                    {rw.offerText || rw.description}
                  </p>
                </div>
                <span className="px-gutter-sm py-0.5 rounded-full bg-indigo-soft text-indigo-on-soft font-mono text-mono-sm shrink-0">
                  {rw.pointsCost} pts
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Redemptions */}
      <section aria-labelledby="redemptions-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 id="redemptions-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            Recent Redemptions
          </h2>
          <Link to="/live-leaderboard" className="font-label text-label-sm text-apple-blue-brand dark:text-apple-blue-bright">
            Campus Rank
          </Link>
        </div>
        {redemptions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {redemptions.slice(0, 6).map((ord) => (
              <div
                key={ord.id}
                className="p-gutter-md rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="w-12 h-12 rounded-lg bg-mint-soft text-mint-on-soft inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>
                  </span>
                  <div className="min-w-0">
                    <p className="font-title text-title-sm truncate">
                      {ord.items.map((i) => i.name).join(', ')}
                    </p>
                    <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums">
                      {ord.orderNumber || ord.tokenNumber} · {ord.createdAt}
                    </p>
                  </div>
                </div>
                <span className="px-gutter-sm py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-label-sm shrink-0">
                  {ord.note || 'Applied'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border text-center text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
            {isAuthenticated
              ? 'No Meal Pass redemptions yet. Eligible orders will appear here automatically.'
              : 'Sign in to view your Meal Pass redemption history.'}
          </div>
        )}
      </section>
    </div>
  );
};
