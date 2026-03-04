import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'

function PrivateRoute({ children }) {
  const { accessToken } = useSelector((state) => state.auth)
  const location = useLocation()

  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default PrivateRoute
