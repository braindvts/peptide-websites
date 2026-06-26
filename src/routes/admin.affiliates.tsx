import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/store";

export const Route = createFileRoute("/admin/affiliates")({
  component: AdminAffiliatesRedirect,
});

/** Legacy URL — sends admins to their account page. */
function AdminAffiliatesRedirect() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.isAdmin) {
      navigate({ to: "/account", replace: true });
    } else {
      navigate({ to: "/login", replace: true });
    }
  }, [user, navigate]);

  return null;
}
