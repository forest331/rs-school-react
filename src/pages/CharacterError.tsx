import { isRouteErrorResponse, Link, useLocation, useRouteError } from 'react-router';

export function CharacterError() {
  const error = useRouteError();
  const location = useLocation();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  const title = isNotFound ? 'Character not found' : 'Something went wrong';

  return (
    <div>
      <h2>{title}</h2>
      <Link to={{ pathname: '/', search: location.search }}>Back to list</Link>
    </div>
  );
}
