import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function CatalogError() {
  const error = useRouteError();

  let title = 'Something went wrong';
  let description = 'Failed to load the character list';

  if (isRouteErrorResponse(error)) {
    title = `error ${error.status}`;
    description =
      typeof error.data === 'string' && error.data ? error.data : error.statusText || description;
  } else if (error instanceof Error) {
    description = error.message;
  }

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <Link to="/?page=1">Return to the first page</Link>
    </div>
  );
}
