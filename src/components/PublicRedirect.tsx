import { Navigate, useLocation } from "react-router-dom";

/** Preserve attribution and destination anchors on legacy public routes. */
export default function PublicRedirect({ to }: { to: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: to, search, hash }} replace />;
}
