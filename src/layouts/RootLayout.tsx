import { NavLink, Outlet } from 'react-router';

export function RootLayout() {
  return (
    <div>
      <header>
        <nav>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Characters
          </NavLink>
          <NavLink to="/about" end className={({ isActive }) => (isActive ? 'active' : '')}>
            About page
          </NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
