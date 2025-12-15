import { Navigate } from "react-router-dom";
import { useAuth } from "../store/auth";

export default function RoleBasedRoute({ allowedRoles, children }) {
  const { userData,logOutUser } = useAuth(); // user.role
  if (!userData) return <Navigate to="/login" replace />;
  
  if (!allowedRoles.includes(userData.role)) {
    logOutUser();
    return <Navigate to="/login" replace />;
  }

  return children;
}