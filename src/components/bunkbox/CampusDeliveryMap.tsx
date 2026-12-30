import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';

interface CampusDeliveryMapProps {
  status: 'new' | 'preparing' | 'ready' | 'completed';
  tokenNumber: string;
  station: string;
  etaLabel: string;
}

export const CampusDeliveryMap: React.FC<CampusDeliveryMapProps> = ({
  status,
  tokenNumber,
  station,
  etaLabel,
}) => {
  const { showToast } = useToast();
  const [pulse, setPulse] = useState(false);

  // Honest progress visualization strictly driven by backend kitchen status (no fake GPS coordinates)
  const stageMeta =
    status === 'completed'
      ? { label: 'Picked Up', progressPath: 'M112 198 L112 136 L440 136 L528 92', markerLeft: '82.5%', markerTop: '32%', note: 'Order handed over' }
      : status === 'ready'
      ? { label: 'Ready for Pickup', progressPath: 'M112 198 L112 136 L440 136 L528 92', markerLeft: '82.5%', markerTop: '32%', note: `Ready at ${station}` }
      : status === 'preparing'
      ? { label: 'Preparing at Kitchen', progressPath: 'M112 198 L112 136 L310 136', markerLeft: '48%', markerTop: '47%', note: `Cooking at ${station}` }
      : { label: 'Order Received', progressPath: 'M112 198 L112 152', markerLeft: '17%', markerTop: '54%', note: `Queued at ${station}` };

  const handleRecenter = () => {
    setPulse(true);
    window.setTimeout(() => setPulse(false), 700);
    showToast(`Stage: ${stageMeta.label} · Token ${tokenNumber}`, 'info');
  };

  return (
    <div
      aria-label={`BunkBox campus order progress illustration showing status ${stageMeta.label}`}
      className="relative w-full h-64 sm:h-72 lg:h-full min-h-[268px] rounded-xl overflow-hidden border border-redesign-light-border dark:border-redesign-dark-border bg-[#E9EEF4] dark:bg-[#14171F] shadow-sm"
    >
      <svg viewBox="0 0 640 288" preserveAspectRatio="xMidYMid slice" className="w-full h-full object-cover" aria-hidden="true">
        <rect x="0" y="0" width="640" height="288" className="fill-[#EDF2F7] dark:fill-[#141820]" />
        <rect x="28" y="24" width="164" height="86" rx="10" className="fill-[#DCEAD9] dark:fill-[#192B24]" />
        <rect x="228" y="22" width="192" height="72" rx="10" className="fill-[#E2E8F0] dark:fill-[#1E2430]" />
        <rect x="454" y="26" width="156" height="88" rx="10" className="fill-[#DCEAD9] dark:fill-[#192B24]" />
        <rect x="34" y="162" width="196" height="96" rx="10" className="fill-[#E2E8F0] dark:fill-[#1E2430]" />
        <rect x="268" y="168" width="166" height="90" rx="10" className="fill-[#DCEAD9] dark:fill-[#192B24]" />
        <rect x="468" y="156" width="142" height="102" rx="10" className="fill-[#E2E8F0] dark:fill-[#1E2430]" />

        <path d="M0 136 H640" strokeWidth="18" className="stroke-[#FFFFFF] dark:stroke-[#232936]" fill="none" />
        <path d="M210 0 V288" strokeWidth="16" className="stroke-[#FFFFFF] dark:stroke-[#232936]" fill="none" />
        <path d="M440 0 V288" strokeWidth="16" className="stroke-[#FFFFFF] dark:stroke-[#232936]" fill="none" />
        <path d="M0 136 H640" strokeWidth="1.5" strokeDasharray="8 8" className="stroke-[#CBD5E1] dark:stroke-[#364154]" fill="none" />

        {/* Planned campus route (Dashed) */}
        <path
          d="M112 198 L112 136 L440 136 L528 92"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="7 7"
          className="stroke-[#94A3B8] dark:stroke-[#64748B]"
          fill="none"
        />

        {/* Order stage progress (Solid Apple Blue) */}
        <path
          d={stageMeta.progressPath}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-[#0071E3] dark:stroke-[#389BFF] transition-all duration-500"
          fill="none"
        />
      </svg>

      {/* Top-Left Floating Status/ETA Pill */}
      <div className="absolute top-3 left-3 z-10 px-gutter-md py-1 rounded-full bg-redesign-light-surface/95 dark:bg-redesign-dark-surface/95 backdrop-blur-md border border-redesign-light-border dark:border-redesign-dark-border shadow-sm flex items-center gap-1.5">
        <span className={`w-2 h-2 rounded-full ${status === 'ready' || status === 'completed' ? 'bg-mint-brand dark:bg-mint-soft' : 'bg-indigo-bright animate-pulse'}`} />
        <span className="font-label text-label-sm text-redesign-light-on-surface dark:text-redesign-dark-on-surface tabular-nums">
          {etaLabel} · Campus Progress
        </span>
      </div>

      {/* Top-Right Recenter Button */}
      <button
        type="button"
        onClick={handleRecenter}
        aria-label="Highlight current order stage"
        className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-redesign-light-surface/95 dark:bg-redesign-dark-surface/95 backdrop-blur-md border border-redesign-light-border dark:border-redesign-dark-border shadow-sm inline-flex items-center justify-center text-redesign-light-on-surface dark:text-redesign-dark-on-surface active:scale-95 transition-transform"
      >
        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
          my_location
        </span>
      </button>

      {/* Origin Pin: BUNKBOX Hub */}
      <div className="absolute left-[17%] top-[68%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <span className="w-8 h-8 rounded-full bg-indigo-brand text-indigo-on-brand border-2 border-[#FFFFFF] shadow-md inline-flex items-center justify-center">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            storefront
          </span>
        </span>
        <span className="mt-0.5 px-1.5 py-0.5 rounded bg-redesign-light-surface/95 dark:bg-redesign-dark-surface/95 text-redesign-light-on-surface dark:text-redesign-dark-on-surface font-label text-[11px] shadow-sm whitespace-nowrap">
          Kitchen
        </span>
      </div>

      {/* Dynamic Stage Marker (NOT fabricated GPS) */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-500"
        style={{ left: stageMeta.markerLeft, top: stageMeta.markerTop }}
      >
        <span
          className={`relative flex items-center justify-center w-10 h-10 rounded-full bg-apple-blue-brand text-apple-blue-on-brand border-2 border-[#FFFFFF] shadow-lg ${
            pulse ? 'scale-110 ring-4 ring-apple-blue-brand/30' : ''
          } transition-transform`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {status === 'ready' || status === 'completed' ? 'check_circle' : 'restaurant'}
          </span>
        </span>
        <span className="mt-0.5 px-1.5 py-0.5 rounded bg-apple-blue-brand text-apple-blue-on-brand font-mono text-[11px] shadow-sm whitespace-nowrap tabular-nums">
          #{tokenNumber}
        </span>
      </div>

      {/* Destination Pin: Hostel / Counter Pickup */}
      <div className="absolute right-[13%] top-[24%] flex flex-col items-center">
        <span className="w-8 h-8 rounded-full bg-mint-brand text-mint-on-brand border-2 border-[#FFFFFF] shadow-md inline-flex items-center justify-center">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            home
          </span>
        </span>
        <span className="mt-0.5 px-1.5 py-0.5 rounded bg-redesign-light-surface/95 dark:bg-redesign-dark-surface/95 text-redesign-light-on-surface dark:text-redesign-dark-on-surface font-label text-[11px] shadow-sm whitespace-nowrap">
          Pickup
        </span>
      </div>

      {/* Honest Illustration Info Strip */}
      <div className="absolute bottom-3 inset-x-3 z-10 px-gutter-md py-gutter-xs rounded-lg bg-redesign-light-surface/95 dark:bg-redesign-dark-surface/95 backdrop-blur-md border border-redesign-light-border dark:border-redesign-dark-border flex items-center justify-between gap-gutter-sm shadow-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <span className="w-8 h-8 rounded-full bg-indigo-soft text-indigo-on-soft inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              location_on
            </span>
          </span>
          <div className="min-w-0">
            <p className="font-label text-label-sm text-redesign-light-on-surface dark:text-redesign-dark-on-surface truncate">
              {stageMeta.label}
            </p>
            <p className="text-[11px] text-redesign-light-on-variant dark:text-redesign-dark-on-variant truncate">
              {stageMeta.note} · Live GPS not enabled (status-based view)
            </p>
          </div>
        </div>
        <span className="px-gutter-xs py-0.5 rounded-full bg-mint-soft text-mint-on-soft font-mono text-[11px] tabular-nums shrink-0">
          #{tokenNumber}
        </span>
      </div>
    </div>
  );
};
