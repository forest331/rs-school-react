import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div>
      <h1>404</h1>
      <p>Page not found</p>
      <Link to="/">Home</Link>
    </div>
  );
}
