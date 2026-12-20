# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Выбор React Router Data Mode

- **Did:** Зафиксирован выбор React Router v7 в Data Mode и хранение состояния поиска и пагинации в URL.
- **Options considered:** React Router или TanStack Router; для React Router — Data Mode или Declarative Mode. Критерии: необходимые примитивы для вложенных маршрутов и загрузки данных, обработка ошибок, работа с URL-параметрами и стоимость освоения. См. `docs/router.md` → Getting Started, API Reference, URL values и Hooks.
- **Decision & justification:** Выбран React Router v7 в Data Mode: зрелая библиотека предоставляет `loader`, `errorElement` и `Outlet`; `searchParams` для поиска и пагинации будут вручную нормализоваться и типизироваться, сохраняя URL единственным источником истины.
- **Concepts explained:** URL-driven состояние, загрузка данных через `loader`, вложенный рендеринг через `Outlet`.
- **TODO:** URL-схема детали определена в следующем решении.

## 2026-12-18 — URL-схема списка и детали

- **Did:** Определены URL-адреса списка и выбранного персонажа с состоянием поиска и пагинации в query.
- **Options considered:** Параметр сущности в пути (`/character/:characterId`) с `page` и `search` в query или выбранная деталь как query-параметр (`?page=2&details=1`). Критерии: доступность ссылки на сущность, сохранение состояния списка и требование маршрута с параметром. См. `docs/TASK.md` → Features 3–5 и `docs/router.md` → URL values, `useSearchParams`, `useParams`.
- **Decision & justification:** Список использует `/` с обязательным `?page=1`, поиск — `?search=...`, детали — вложенный маршрут `/character/:characterId` с сохранением `page` и `search` в query. При изменении поиска `page` сбрасывается на 1. Параметр пути даёт ссылку на сущность, а query сохраняет состояние списка; вариант `?page=2&details=1` отклонён, поскольку задание требует маршрут с параметром.
- **Concepts explained:** Path-параметр для выбранной сущности; query-параметры для состояния списка.
- **TODO:** При реализации проверить обязательное наличие `page` и сохранение query при открытии и закрытии детали.

## 2026-12-18 — Карта маршрутов и компонентов

- **Did:** Зафиксировано дерево маршрутов: pathless `RootLayout` с навигацией и `<Outlet />`; `/` — `CatalogPage` с loader списка, поиском, пагинацией и `<Outlet />`; дочерний `character/:characterId` — `CharacterDetails` с loader детали, индикатором загрузки и кнопкой закрытия; `/about` — `AboutPage`; `*` — `NotFoundPage`.
- **Options considered:** Каталог как родитель маршрута детали, чтобы список оставался видимым и detail view отображался через вложенный `<Outlet />`; query-параметры `page` и `search` сохраняются при открытии и закрытии детали. См. `docs/TASK.md` → Features 2–5 и `docs/router.md` → Navigation and Outlet.
- **Decision & justification:** На `/` дочерний `<Outlet />` пуст, поэтому элемент не выбран изначально. Деталь использует path-параметр для ссылки, которой можно поделиться; состояние списка остаётся в query, чтобы восстановить ту же страницу и поиск.
- **Concepts explained:** Pathless layout, вложенные маршруты и `<Outlet />` для master-detail.
- **TODO:** Реализовать карту маршрутов и проверить соответствие URL-состояния требованиям.

## 2026-12-18 — Выбор API

- **Did:** Выбран Rick & Morty API в качестве источника данных каталога.
- **Options considered:** Рекомендованный заданием Rick & Morty API или другой бесплатный API с пагинацией и без ключа. Критерии: доступность без ключа, наличие пагинации и endpoint для деталей. См. `docs/TASK.md` → What you'll build.
- **Decision & justification:** Выбран Rick & Morty API, так как он рекомендован заданием, не требует ключа, отдаёт пагинацию (`info`) и детали (`/character/:id`).
- **Concepts explained:** Ответ API включает сведения о пагинации и отдельную загрузку детали по ID.
- **TODO:** Описать типы ответов API и связать list/detail loaders с соответствующими endpoints.

## 2026-12-18 — Структура E2E-тестов

- **Did:** Выбрана структура E2E-тестов с inline-селекторами и функциями-хелперами в `e2e/helpers.ts`, без Page Object классов. Сценарии: пагинация, поиск, открытие и закрытие детали, 404.
- **Options considered:** Функции-хелперы или Page Object классы; ролевые/семантические локаторы или `getByTestId`; мокирование сети через `page.route` или запросы к внешнему API. Критерии: небольшое число сценариев, простота поддержки, доступная семантика и стабильность CI. См. `docs/TASK.md` → Feature 9 и `docs/README.md` → Playwright.
- **Decision & justification:** Выбраны inline-селекторы и функции-хелперы без Page Object классов, поскольку сценариев мало, а классы были бы оверинжинирингом (YAGNI). Предпочтительны `getByRole`, `getByLabel` и `getByText`; `getByTestId` используется только при отсутствии семантической роли, например для индикатора загрузки. Сеть мокается через `page.route` для стабильности в CI и независимости от внешнего API.
- **Concepts explained:** Семантические локаторы Playwright и перехват сетевых запросов через `page.route`.
- **TODO:** Реализовать helper-функции и E2E-сценарии, проверяющие пользовательские действия.

## 2026-12-20 — Проверка каркаса маршрутизации

- **Did:** Проверены структура маршрутов, layout-компоненты, точка входа, unit-тесты и production-сборка; несоответствие имени параметра детали исправлено и чтение перенесено на `characterId`.
- **Options considered:** Согласование реализованного каркаса с ранее зафиксированной URL-схемой, Data Mode и вложенным master-detail. Критерии: наличие общего layout и вложенного `<Outlet />`, совпадение ключа path-параметра в маршруте и компоненте, работоспособность сборки и базовых тестов.
- **Decision & justification:** Базовый каркас Data Mode настроен корректно: `RootLayout` использует `<Outlet />`, `/` рендерит `CatalogPage` с вложенным `<Outlet />`, маршрут детали объявлен как `character/:characterId`, а `/about` и `*` подключены. Имя параметра в `CharacterDetails` теперь согласовано с маршрутом. Установлен `react-router` latest → `^8.5.5`; для наших задач в Data Mode API (`createBrowserRouter`, `RouterProvider`, `loader`, `errorElement`, `Outlet`, hooks) идентичен v7, поэтому решение о режиме остаётся в силе, а версия обновлена до текущего major.
- **Concepts explained:** Вложенные маршруты через `<Outlet />`, data-routing, типизированное чтение параметра через `useParams<{ characterId: string }>()`.
- **TODO:** Расширить маршрутные тесты проверкой детализации и сохранить URL-состояние `page` и `search`.
