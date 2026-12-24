import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function CatalogError() {
  const error = useRouteError();

  const isTooMany = isRouteErrorResponse(error) && error.status === 429;
  const isNetwork = isRouteErrorResponse(error) && error.status === 503;

  let title = isTooMany
    ? 'Too many requests'
    : isNetwork
      ? 'Network error'
      : 'Something went wrong';

  let message = isTooMany
    ? 'The API is rate-limited. Please wait a few seconds and try again.'
    : isNetwork
      ? 'Could not reach the API. Check your connection and try again.'
      : 'Failed to load characters.';

  if (!isTooMany && !isNetwork) {
    if (isRouteErrorResponse(error)) {
      title = `Error ${error.status}`;
      message =
        typeof error.data === 'string' && error.data ? error.data : error.statusText || message;
    } else if (error instanceof Error) {
      message = error.message;
    }
  }

  return (
    <div>
      <h1>{title}</h1>
      <p>{message}</p>
      <Link to="/?page=1">Return to the first page</Link>
    </div>
  );
}
