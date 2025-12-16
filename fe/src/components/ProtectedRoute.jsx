// components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useUserStore } from "../stores/useUserStore";

const ProtectedRoute = ({ children, role }) => {
  const { user } = useUserStore();

  if (!user) return <Navigate to="/signin" replace />;

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
