import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';
import { useStudent } from '../context/StudentContext';
import { useAdminKitchen } from '../context/AdminKitchenContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { CampusDeliveryMap } from '../components/bunkbox/CampusDeliveryMap';

type OrderFilter = 'all' | 'active' | 'past';

export const TrackOrder: React.FC = () => {
  const { activeOrder, orderHistory, secondsRemaining, isLoadingOrders, setIsReceiptModalOpen } = useOrder();
  const { isAuthenticated } = useStudent();
  const { menuItems } = useAdminKitchen();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<OrderFilter>('all');

  const activeOrders = useMemo(
    () => orderHistory.filter((o) => o.status !== 'completed'),
    [orderHistory]
  );

  const pastOrders = useMemo(
    () => orderHistory.filter((o) => o.status === 'completed'),
    [orderHistory]
  );

  const liveOrder = activeOrder && activeOrder.status !== 'completed' ? activeOrder : activeOrders[0] || null;

  const etaLabel = useMemo(() => {
    if (!liveOrder) return '';
    if (liveOrder.status === 'ready') return 'Ready now';
    if (liveOrder.status === 'completed') return 'Completed';
    if (secondsRemaining > 0) {
      const mins = Math.floor(secondsRemaining / 60);
      const secs = secondsRemaining % 60;
      return `${mins}:${String(secs).padStart(2, '0')} ETA`;
    }
    return `~${liveOrder.etaMinutes || 8} mins`;
  }, [liveOrder, secondsRemaining]);

  const handleReorder = (rawItemNames: string[]) => {
    let added = 0;
    for (const rawName of rawItemNames) {
      const cleanName = rawName.replace(/^\d+x\s*/i, '').trim().toLowerCase();
      const found = menuItems.find(
        (m) => m.name.toLowerCase() === cleanName && m.inStock
      );
      if (found) {
        addToCart(found, 1);
        added += 1;
      }
    }
    if (added > 0) {
      showToast(`${added} item${added > 1 ? 's' : ''} added to box for reorder`);
    } else {
      showToast('Items are currently unavailable — browse menu to reorder', 'info');
    }
  };

  const progressSteps = liveOrder
    ? liveOrder.status === 'ready' || liveOrder.status === 'completed'
      ? 3
      : liveOrder.status === 'preparing'
      ? 2
      : 1
    : 0;

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl flex flex-col gap-gutter-xl lg:gap-section">
      {/* Page Header + Filter */}
      <section aria-labelledby="orders-page-title" className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex items-baseline gap-gutter-sm">
          <h1 id="orders-page-title" className="font-headline text-headline-lg text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
            Your Orders
          </h1>
          <span className="font-mono text-mono-sm text-indigo-brand dark:text-indigo-bright tabular-nums">
            {activeOrders.length} Active
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Filter orders"
          className="grid grid-cols-3 w-full sm:w-80 p-1 rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border"
        >
          {(['all', 'active', 'past'] as OrderFilter[]).map((key) => {
            const selected = filter === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(key)}
                className={`py-1.5 rounded-full font-label text-label-sm capitalize transition-colors ${
                  selected
                    ? 'bg-redesign-light-on-surface dark:bg-redesign-dark-on-surface text-redesign-light-surface dark:text-redesign-dark-surface shadow-sm'
                    : 'text-redesign-light-on-variant dark:text-redesign-dark-on-variant'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>
      </section>

      {!isAuthenticated ? (
        <section className="p-gutter-xl rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border text-center flex flex-col items-center gap-gutter-md">
          <span className="w-14 h-14 rounded-full bg-indigo-soft text-indigo-on-soft inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">receipt_long</span>
          </span>
          <div className="max-w-md flex flex-col gap-1">
            <h2 className="font-headline text-headline-md">Sign in to track your orders</h2>
            <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
              View real-time kitchen status, pickup token numbers, receipts, and quick reorder history.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            <Link to="/login" className="px-gutter-xl py-gutter-sm rounded-full bg-orange text-on-orange font-label text-label-lg">
              Login
            </Link>
            <Link to="/menu" className="px-gutter-xl py-gutter-sm rounded-full bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high border border-redesign-light-border dark:border-redesign-dark-border font-label text-label-lg">
              Browse Menu
            </Link>
          </div>
        </section>
      ) : isLoadingOrders ? (
        <div className="h-72 rounded-xl bg-redesign-light-surface-low dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border animate-pulse" />
      ) : (
        <>
          {/* Live Order Map + Status Card */}
          {(filter === 'all' || filter === 'active') && (
            <section aria-labelledby="live-order-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              {liveOrder ? (
                <>
                  <div className="lg:col-span-7">
                    <CampusDeliveryMap
                      status={liveOrder.status}
                      tokenNumber={liveOrder.tokenNumber || liveOrder.orderNumber || 'ORDER'}
                      station={liveOrder.station || 'Counter #01'}
                      etaLabel={etaLabel}
                    />
                  </div>

                  <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
                    <h2 id="live-order-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                      Active Order
                    </h2>

                    <article className="flex-1 p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-mint-brand/40 dark:border-mint-soft/40 shadow-sm flex flex-col justify-between gap-gutter-md">
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex items-center gap-gutter-sm min-w-0">
                          <span className="w-11 h-11 rounded-full bg-mint-soft text-mint-on-soft inline-flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                              {liveOrder.status === 'ready' ? 'check_circle' : 'restaurant'}
                            </span>
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-gutter-xs">
                              <span className="font-mono text-mono-sm text-mint-on-soft dark:text-mint-soft tabular-nums">
                                {liveOrder.orderNumber || `#${liveOrder.tokenNumber}`}
                              </span>
                              <span className="px-gutter-xs py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-[11px] tabular-nums">
                                {etaLabel}
                              </span>
                            </div>
                            <h3 className="font-title text-title-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                              {liveOrder.status === 'ready'
                                ? 'Ready for Pickup'
                                : liveOrder.status === 'preparing'
                                ? 'Preparing in Kitchen'
                                : 'Pending Acceptance'}
                            </h3>
                          </div>
                        </div>
                        <span className="font-headline text-headline-md tabular-nums shrink-0">
                          ₹{liveOrder.totalAmount}
                        </span>
                      </div>

                      {/* 3-Step Kitchen Progress */}
                      <div className="flex flex-col gap-gutter-xs p-gutter-md rounded-lg bg-redesign-light-surface-low dark:bg-redesign-dark-surface-low border border-redesign-light-border dark:border-redesign-dark-border">
                        <div className="grid grid-cols-3 gap-1.5">
                          <div className={`h-2 rounded-full ${progressSteps >= 1 ? 'bg-mint-brand dark:bg-mint-soft' : 'bg-redesign-light-border dark:bg-redesign-dark-surface-high'}`} />
                          <div className={`h-2 rounded-full ${progressSteps >= 2 ? 'bg-mint-brand dark:bg-mint-soft' : 'bg-redesign-light-border dark:bg-redesign-dark-surface-high'}`} />
                          <div className={`h-2 rounded-full ${progressSteps >= 3 ? 'bg-mint-brand dark:bg-mint-soft' : 'bg-redesign-light-border dark:bg-redesign-dark-surface-high'}`} />
                        </div>
                        <div className="flex items-center justify-between text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                          <span className={progressSteps >= 1 ? 'font-label text-mint-on-soft dark:text-mint-soft' : ''}>Pending</span>
                          <span className={progressSteps >= 2 ? 'font-label text-mint-on-soft dark:text-mint-soft' : ''}>Preparing</span>
                          <span className={progressSteps >= 3 ? 'font-label text-mint-on-soft dark:text-mint-soft' : ''}>Ready</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-redesign-light-border dark:border-redesign-dark-border">
                        <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate">
                          {liveOrder.items.map((i) => i.name).join(', ')}
                        </p>
                        <button
                          type="button"
                          onClick={() => setIsReceiptModalOpen(true)}
                          className="px-gutter-md py-gutter-xs rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm shrink-0 active:scale-95 transition-transform"
                        >
                          Receipt
                        </button>
                      </div>
                    </article>
                  </div>
                </>
              ) : (
                <div className="lg:col-span-12 p-gutter-xl rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <span className="w-12 h-12 rounded-full bg-indigo-soft text-indigo-on-soft inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-headline-md" aria-hidden="true">lunch_dining</span>
                    </span>
                    <div>
                      <h2 id="live-order-heading" className="font-title text-title-md">No active orders right now</h2>
                      <p className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                        Place an order from the menu to track live kitchen preparation here.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/menu"
                    className="px-gutter-lg py-gutter-xs rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm shrink-0"
                  >
                    Order Now
                  </Link>
                </div>
              )}
            </section>
          )}

          {/* Past Orders */}
          {(filter === 'all' || filter === 'past') && (
            <section aria-labelledby="past-orders-heading" className="flex flex-col gap-gutter-md">
              <h2 id="past-orders-heading" className="font-headline text-headline-md text-redesign-light-on-surface dark:text-redesign-dark-on-surface">
                Past Orders
              </h2>

              {pastOrders.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                  {pastOrders.map((ord) => (
                    <article
                      key={ord.id}
                      className="p-gutter-md rounded-xl bg-redesign-light-surface dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border flex items-center gap-gutter-md"
                    >
                      <span className="w-16 h-16 rounded-lg bg-redesign-light-surface-low dark:bg-redesign-dark-surface-high text-indigo-brand dark:text-indigo-bright inline-flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">restaurant</span>
                      </span>
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-gutter-xs">
                          <span className="font-mono text-mono-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums truncate">
                            {ord.orderNumber || `#${ord.tokenNumber}`}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-label text-[11px] shrink-0">
                            Completed
                          </span>
                        </div>
                        <h3 className="font-title text-title-sm truncate">
                          {ord.items.map((i) => i.name).join(', ')}
                        </h3>
                        <div className="flex items-center justify-between pt-1 gap-2">
                          <span className="text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant tabular-nums truncate">
                            {ord.createdAt} · ₹{ord.totalAmount}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleReorder(ord.items.map((i) => i.name))}
                            className="px-gutter-sm py-1 rounded-full bg-apple-blue-brand dark:bg-apple-blue-bright text-apple-blue-on-brand dark:text-apple-blue-on-bright font-label text-label-sm active:scale-95 transition-transform shrink-0"
                          >
                            Reorder
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="p-gutter-lg rounded-xl bg-redesign-light-surface-card dark:bg-redesign-dark-surface-card border border-redesign-light-border dark:border-redesign-dark-border text-center text-body-sm text-redesign-light-on-variant dark:text-redesign-dark-on-variant">
                  No completed orders yet.
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
};
