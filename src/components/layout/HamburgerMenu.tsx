import { Settings, HelpCircle, Info, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface HamburgerMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const menuItems = [
  { name: "Settings", icon: Settings, path: "/settings" },
  { name: "Help & Support", icon: HelpCircle, path: "/help" },
  { name: "About", icon: Info, path: "/about" },
];

export function HamburgerMenu({ open, onOpenChange }: HamburgerMenuProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-64">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        
        <nav className="flex flex-col gap-2 mt-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => onOpenChange(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted transition-colors"
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
          
          <div className="border-t my-2" />
          
          <button
            onClick={() => {
              // Handle logout
              onOpenChange(false);
            }}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted transition-colors text-destructive"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
