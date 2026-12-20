import { createBrowserRouter } from 'react-router';
import { routes } from './routes';

const basename = import.meta.env.BASE_URL.replace(/\/$/u, '') || '/';

export const router = createBrowserRouter(routes, { basename });
