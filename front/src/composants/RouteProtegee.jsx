import { Navigate, useLocation } from "react-router-dom";
import { jeton } from "../auth";

export default function RouteProtegee({ children }) {
  const location = useLocation();

  return jeton() ? (
    children
  ) : (
    <Navigate to="/connexion" state={{ from: location }} replace />
  );
}
