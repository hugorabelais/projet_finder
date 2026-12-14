import { Navigate, useLocation } from "react-router-dom";
import { jeton } from "../auth";
import type { PropsRouteProtegee } from "../types";

export default function RouteProtegee({ children }: PropsRouteProtegee) {
  const location = useLocation();

  return jeton() ? (
    children
  ) : (
    <Navigate to="/connexion" state={{ from: location }} replace />
  );
}
