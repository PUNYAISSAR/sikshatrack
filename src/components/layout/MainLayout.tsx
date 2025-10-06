import { ReactNode, useState } from "react";
import { Header } from "./Header";
import { BottomTabBar } from "./BottomTabBar";
import { HamburgerMenu } from "./HamburgerMenu";
import { OfflineIndicator } from "@/components/ui/offline-indicator";

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
}

export function MainLayout({ children, title }: MainLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuClick={() => setMenuOpen(true)} title={title} />
      <HamburgerMenu open={menuOpen} onOpenChange={setMenuOpen} />
      
      <main className="pb-20 md:pb-4">
        {children}
      </main>
      
      <BottomTabBar />
      <OfflineIndicator />
    </div>
  );
}
