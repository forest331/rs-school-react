import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function CatalogError() {
  const error = useRouteError();

  let title = 'Что-то пошло не так';
  let description = 'Не удалось загрузить список персонажей';

  if (isRouteErrorResponse(error)) {
    title = `Ошибка ${error.status}`;
    description =
      typeof error.data === 'string' && error.data ? error.data : error.statusText || description;
  } else if (error instanceof Error) {
    description = error.message;
  }

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <Link to="/?page=1">Вернуться на первую страницу</Link>
    </div>
  );
}
