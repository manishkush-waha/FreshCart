import { Outlet } from 'react-router-dom'

function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-100 via-white to-orange-50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft">
        <Outlet />
      </div>
    </div>
  )
}

export default AuthLayout
