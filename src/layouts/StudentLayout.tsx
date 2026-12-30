import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { BunkBoxHeader } from '../components/bunkbox/BunkBoxHeader';
import { MobileBottomNav } from '../components/bunkbox/MobileBottomNav';
import { BunkBoxFooter } from '../components/bunkbox/BunkBoxFooter';
import { ToastNotification } from '../components/bunkbox/ToastNotification';
import { SearchModal } from '../components/common/SearchModal';
import { CartTray } from '../components/menu/CartTray';
import { ReceiptModal } from '../components/orders/ReceiptModal';
import { AuthModal } from '../components/common/AuthModal';
import { EditProfileModal } from '../components/common/EditProfileModal';
import { useCart } from '../context/CartContext';
import { useStudent } from '../context/StudentContext';

export const StudentLayout: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { isCartDrawerOpen, setIsCartDrawerOpen } = useCart();
  const { isAuthModalOpen, closeAuthModal, isEditProfileOpen, closeEditProfileModal } = useStudent();

  return (
    <div className="min-h-screen flex flex-col bg-redesign-light-surface dark:bg-redesign-dark-surface text-redesign-light-on-surface dark:text-redesign-dark-on-surface transition-colors duration-200 pb-16 lg:pb-0">
      <BunkBoxHeader />

      <main className="flex-1 w-full">
        <Outlet />
      </main>

      <BunkBoxFooter />
      <MobileBottomNav />
      <ToastNotification />

      {/* Global Drawers & Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {isCartDrawerOpen && (
        <CartTray
          isDrawer={true}
          onClose={() => setIsCartDrawerOpen(false)}
        />
      )}

      <ReceiptModal />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
      />

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={closeEditProfileModal}
      />
    </div>
  );
};
