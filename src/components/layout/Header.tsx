import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export function Header() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/login"); // Redirect to login screen after sign out
  };

  return (
    <header className="w-full bg-gray-900 text-white p-4 flex justify-between items-center shadow-md">
      <div>
        <span className="text-sm text-gray-400">Signed in as:</span>
        <p className="font-medium">{user?.email}</p>
      </div>
      <Button variant="destructive" onClick={handleSignOut}>
        Sign Out
      </Button>
    </header>
  );
}
