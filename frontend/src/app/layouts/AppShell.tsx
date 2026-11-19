import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "../../components/navigation/Sidebar.js";
import { TopNav } from "../../components/navigation/TopNav.js";
import { MobileNav } from "../../components/navigation/MobileNav.js";
import { PersistentPlayer } from "../../components/player/PersistentPlayer.js";
import { FullPlayerModal } from "../../components/player/FullPlayerModal.js";
import { AuthModal } from "../../components/auth/AuthModal.js";
import { useAuthStore } from "../../stores/authStore.js";
import { usePlayerStore } from "../../stores/playerStore.js";

export const AppShell: React.FC = () => {
  const { checkAuth } = useAuthStore();
  const { initAudio, restorePlayback } = usePlayerStore();

  useEffect(() => {
    checkAuth();
    initAudio();
    restorePlayback();
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-obsidian text-gold-warm select-none">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <TopNav />

        <main className="flex-1 overflow-y-auto relative scroll-smooth focus:outline-none">
          <Outlet />
        </main>

        {/* Persistent Bottom Player */}
        <PersistentPlayer />

        {/* Mobile Bottom Navigation Bar */}
        <MobileNav />
      </div>

      {/* Full Player Modal */}
      <FullPlayerModal />

      {/* Auth Modal */}
      <AuthModal />
    </div>
  );
};

