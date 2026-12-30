# Decision log — Mini-shop (Task 3)

## 2026-12-25 — State library

- **Did:** Выбрана библиотека состояния Zustand; реализация пока не начиналась.
- **Options considered:** Zustand и Redux Toolkit сравнивались по boilerplate и структуре, частичным обновлениям через селекторы, иммутабельности, персистентности, тестированию и сочетанию с query-библиотекой Task 4. Чтение: `docs/state-management.md` → Theory и Questions to weigh.
- **Decision & justification:** Zustand: «нет опыта ни с Redux Toolkit, ни с Zustand; для этого задания выбрал Zustand, потому что меньше кода и концепций, можно разделить состояние на несколько независимых сторов под модули (cart, products), и принцип работы уже понятен по видео. Готов освоить дисциплину иммутабельных обновлений руками».
- **Concepts explained:** Оба решения поддерживают частичные обновления через селекторы; корзину можно персистить в `localStorage`; выбор связан с query-библиотекой в Task 4 (Zustand → TanStack Query).
- **TODO:** В Task 4 подтвердить TanStack Query. Отдельно решить подход к тестированию. Учесть риски из решения: избегать мутаций в `set`, выбирать примитивы или стабильные ссылки, соотнести термины задания «slice/actions/selectors» с моделью Zustand.

## 2026-12-25 — Cart store shape

- **Did:** Определена модель cart-элемента `{ id, quantity, title, price }`, производные `selectTotal` и `selectCount`, а также отдельные `useCartStore` и `useProductsStore`.
- **Options considered:** Для cart-элемента рассматривались только `id` и `quantity`, копия всего продукта и гибрид `id`, `quantity`, `title`, `price`; для store — единый или отдельные store. Критерии: доступность summary сразу после reload, избегание ненужного дублирования продуктовых данных, согласованность производных значений и необходимость связей между store. Чтение: `docs/state-management.md` → Zustand Path.
- **Decision & justification:** «После reload (фича 7) корзина должна сразу показывать total и названия — иначе cart summary не работает без ожидания products. Хранить `image`/описание в cart не нужно — они не участвуют в summary. Селекторы вместо `state.total` — чтобы не было рассинхронизации. Два независимых стора подходят, потому что cart самодостаточен и cross-store селекторы не нужны. `count` — это сумма quantity».
- **Concepts explained:** `total` и `count` — производные данные и вычисляются селекторами, а не хранятся отдельно; count означает сумму quantity.
- **TODO:** Нет открытых пунктов для этого решения.

## 2026-12-25 — Cart persistence

- **Did:** Выбран Zustand middleware `persist` из `zustand/middleware`; сохраняются только `items` через `partialize`.
- **Options considered:** Middleware `persist` и ручная синхронизация через подписку или custom hook. Критерии: объём собственного кода, место синхронизации, восстановление корзины при загрузке и проверяемость записи в хранилище. Чтение: `docs/state-management.md` → Zustand Path.
- **Decision & justification:** «Меньше кода — сериализация, запись и восстановление не пишутся руками. Для `localStorage` гидратация синхронная, cart summary сразу видит восстановленную корзину. `partialize` сохраняет только `items`, временные поля не попадают в хранилище. Тестируется через мок `localStorage` в `test-setup.ts` — поведение “после действия в хранилище лежит X” проверяется напрямую».
- **Concepts explained:** `partialize` ограничивает сохраняемую часть state; при синхронной гидратации из `localStorage` восстановленная корзина доступна на старте.
- **TODO:** Проверка `localStorage` добавлена: persist-тест подтверждает, что сериализуется только `items`, и тест rehydrate проверяет восстановление — см. `Cart store implementation`.

## 2026-12-28 — Cart store actions and selectors

- **Did:** Определён контракт cart-store: `addItem` принимает `Omit<CartItem, 'quantity'>` (`id`, `title`, `price`); для существующего `id` увеличивается quantity. `setQuantity(id, qty)` удаляет item при `qty <= 0`. `selectCount` суммирует quantity всех items; `selectItemQuantity(state, id)` возвращает количество или `0`. Уточнена конфигурация `persist`: `name: "cart"`, `partialize` сохраняет только `items`.
- **Options considered:** При добавлении существующего `id` — увеличить позицию или добавить дубликат; при quantity не больше нуля — удалить позицию или оставить нулевое/отрицательное значение; count — число позиций или сумма quantity; для addItem — принимать cart-поля или весь `Product`; для отсутствующего item — возвращать `0` или отсутствие значения. Критерии: уникальность item по id, корректность селектора, валидность total, смысл бейджа корзины, независимость cart от products-store и однозначная подписка компонента. Для persistence: имя ключа и сохранение только нужных полей. Чтение: `docs/TASK.md` → Features 3–4, 7; `docs/state-management.md` → Zustand Path, selective subscriptions/selectors.
- **Decision & justification:** «`addItem` при существующем `id` увеличивает `quantity` существующего элемента, не добавляет новый. Иначе в корзине будут дубли с одинаковым `id`, и `selectItemQuantity(id)` вернёт неопределённый результат». «`setQuantity(id, qty)` при `qty <= 0` удаляет элемент из корзины. Элемент с `quantity: 0` или отрицательным не имеет смысла и ломает `selectTotal`. UX: нажатие “−” на элементе с quantity 1 убирает товар, а не оставляет с нулём». «`selectCount` считает сумму `quantity` по всем элементам, не число позиций. Бейдж в шапке показывает “сколько всего товаров в корзине” — 2 футболки + 1 кепка = 3, а не 2. Это то, что ожидает пользователь». «`addItem` принимает `Omit<CartItem, 'quantity'>` (`{ id, title, price }`), не `Product`. Cart не зависит от products-стора даже типом. Явно видно, что cart использует от товара только `id`, `title`, `price` — согласуется с моделью `CartItem`, где нет `image`/`description`/`rating`. В тестах cart-стора не нужно конструировать полный `Product` — достаточно трёх полей». «`selectItemQuantity(state, id)` возвращает `quantity` элемента с этим `id` или `0`, если товара нет в корзине. Параметризованный селектор для карточки товара — показать “сколько штук в корзине”. Возвращает число (примитив) — `Object.is` работает корректно, ловушки нет». «`name: "cart"` — ключ в `localStorage`, не пересекается с `theme`; `partialize: (state) => ({ items: state.items })` сохраняет только `items`, Actions не сериализуются, а явная настройка не даст случайно сохранить временные поля в будущем».
- **Concepts explained:** Позиция корзины уникальна по `id`; count — сумма единиц товара; `Omit` выражает зависимость cart от собственного контракта, а не от полного Product; селектор количества возвращает примитив для выборочной подписки.
- **TODO:** Реализация и тесты завершены — см. `Cart store implementation`.

## 2026-12-28 — Cart store implementation

- **Did:** Реализован `src/cart/useCartStore.ts` без зависимости от типа `Product`; действия обновляют items иммутабельно, селекторы возвращают числа, Zustand `persist` сохраняет только `items` под ключом `cart`.
- **Options considered:** Реализация следует записанному контракту действий, селекторов и persistence. Тестами проверены добавление/дубликат, удаление, положительное и неположительное quantity, total/count/item quantity, сохранение только `items` и rehydration.
- **Decision & justification:** Реализацию выполнил студент согласно записанным решениям о независимой модели `CartItem`, поведении действий, производных селекторах и persistence.
- **Concepts explained:** Immutable array updates используют `map`/`filter`/spread; `partialize` ограничивает сохраняемое состояние; тест persist проверяет ключи сериализованного `state`.
- **TODO:** Проверки: cart-store tests — 11/11 passed; `tsc --noEmit` passed. По проверенным требованиям открытых пунктов нет.

## 2026-12-29 — Cart UI subscriptions and summary

- **Did:** Уточнён план UI: `CartBadge` в `Header` и заголовок `Cart (N item(s))` в `CartFlyout` оба показывают `selectCount`; `CartFlyout` показывает позиции и `selectTotal`, кнопки quantity/removal используют cart actions; `ProductsList` подписан на products, `ProductCard` получает `product` пропсом и подписан на `selectItemQuantity(state, product.id)`; `App` собирает `Header`, `ProductsList` и `CartFlyout`. Для пустой корзины предусмотрен `Cart is empty`.
- **Options considered:** Показывать count только в шапке или также в flyout; для selector subscriptions — отдельные значения либо новый объект из объединённого селектора. Критерии: Feature 4 должен показывать count и totals; частичные обновления должны ограничивать перерендеры компонентами, которым изменившиеся данные нужны. Чтение: `docs/TASK.md` → Features 3–4; `docs/state-management.md` → Zustand Path, selective subscriptions/selectors.
- **Decision & justification:** «`CartFlyout` будет показывать count в заголовке (`Cart (N item(s))`) и total внизу. `CartBadge` в шапке дублирует count. Плюрализация — через тернарник `count === 1 ? 'item' : 'items'`».
- **Concepts explained:** Три отдельные Zustand-подписки на `items`, `selectTotal` и `selectCount` не создают `Object.is`-ловушки: `items` сохраняет ссылку между неизменёнными состояниями, total/count — примитивные числа. Избегать объединённого selector, возвращающего новый объект, если не используется shallow-сравнение.
- **TODO:** `Header`, `ProductsList`, `ProductCard` и `CartFlyout` собраны и покрыты компонентными/интеграционными тестами — см. `App integration tests`; UI-план выполнен.

## 2026-12-25 — Products store shape

- **Did:** Для `useProductsStore` выбрана форма `Product[]`; нормализованный `byId` + `ids` не используется.
- **Options considered:** Упорядоченный `Product[]` или нормализованный объект `byId` + список `ids`. Критерии: отображение каталога, поиск товара по ID при добавлении в cart, селекторы и соответствие форме API. Чтение: `docs/state-management.md` → Zustand Path.
- **Decision & justification:** «В Task 3 products-стор используется для одной задачи — отобразить каталог; API возвращает массив; нормализация не решает ни одной реальной проблемы этого задания, а добавляет трансформацию ids → Product[] в рендере и риск ловушки Object.is в селекторе каталога. В Task 4 серверные данные перейдут в TanStack Query, и products-стор сожмётся — нормализация была бы выброшена».
- **Concepts explained:** Нормализация упрощает lookup по ID, но требует отдельного порядка/преобразования для каталога; в cart уже есть объект товара при добавлении.
- **TODO:** По обоснованию, нормализация была бы полезна при большом каталоге, частых обновлениях товаров или детальных страницах; эти сценарии не входят в текущий scope Task 3.

## 2026-12-25 — Theme Context vs cart store

- **Did:** Определено разделение: theme — в `ThemeContext`, cart — в Zustand store. Обоснование для Feature 6 записано здесь.
- **Options considered:** Theme и cart через Context или через store. Критерии: частота изменений, число/роль потребителей и необходимость выборочной подписки. Чтение: `docs/context-api.md` → Understanding Context API.
- **Decision & justification:** «Context не поддерживает выборочную подписку — любой потребитель перерисовывается при изменении значения. Theme меняется редко (переключатель), и перерисовка всего UI при её смене — ожидаемое поведение, поэтому Context подходит. Cart меняется часто (каждое действие с товаром), и разные компоненты читают разные его части (шапка — count, flyout — items и total, карточка — количество конкретного товара), поэтому нужна выборочная подписка — её дают селекторы Zustand. Cart в Context перерисовывал бы всех потребителей на каждое действие, что нарушает требование фичи 3».
- **Concepts explained:** Context распространяет изменения значения всем потребителям; селекторы store позволяют компонентам подписываться на нужные части состояния.
- **TODO:** Тема через Context проверена в компонентных тестах — см. запись `Theme implementation`.

## 2026-12-25 — Type ownership and Product shape

- **Did:** Типы размещаются рядом с владельцами: `Product` в `useProductsStore.ts`, `CartItem` в `useCartStore.ts`, `Theme` в `ThemeContext.tsx`. `Product` отражает ответ FakeStore API: `id`, `title`, `price`, `description`, `category`, `image`, `rating`.
- **Options considered:** Общая папка `src/types/`, типы рядом с фичами или смешанный подход. Для `Product` — полная форма API или только используемые поля с маппингом/`Pick`/`Omit`. Критерии: число типов и их владельцы, готовность формы API, дублирование и необходимость преобразования данных. Чтение: `docs/state-management.md` → Zustand Path; `docs/context-api.md` → Understanding Context API.
- **Decision & justification:** «Типов три, централизованная папка types/ — преждевременная инфраструктура; Product ещё не сверен с API, и правка формы должна происходить рядом со стором; CartItem — отдельный доменный тип (со своим полем quantity), не подмножество Product». «Product = форма ответа FakeStore API (id, title, price, description, category, image, rating). В Task 3 используются только id, title, price, image, но зеркалирование ответа избавляет от маппинга и от Pick/Omit при получении данных; лишние поля не штрафуются».
- **Concepts explained:** Типы TypeScript описывают контракты между store и его потребителями; `CartItem` — самостоятельная модель, не обязана совпадать с `Product`.
- **TODO:** Форма `Product` сверена со всеми записями `src/data/products.json` (`rating.rate`, `rating.count`) — см. `Products store implementation`.

## 2026-12-25 — ThemeContext module layout

- **Did:** Для `src/theme/ThemeContext.tsx` выбрано совместное размещение типа `Theme`, контекста, провайдера и хука `useTheme`. Отдельный компонент `src/theme/ThemeToggle.tsx` и размещение CSS в `src/index.css` выбраны в записи `Theme toggle and styles`.
- **Options considered:** Один модуль для частей механизма Context или отдельные `types.ts`, `useTheme.ts` и `ThemeProvider.tsx`; кнопку можно вынести в компонент или оставить в шапке; стили темы можно держать в отдельном CSS-файле или `index.css`. Критерии: YAGNI, связность механизма и повторное использование кнопки.
- **Decision & justification:** «Минимальный состав — два файла, не больше (YAGNI): `ThemeContext.tsx` объединяет тип, контекст, провайдер и хук, потому что они неразрывны. Папка `context/` с раздельными файлами была бы преждевременной инфраструктурой для одной небольшой фичи; если появится вторая тема-подобная сущность (i18n, локаль), тогда можно рефакторить».
- **Concepts explained:** Provider задаёт Context-значение для потомков; хук инкапсулирует чтение контекста; кнопка меняет тему, а атрибут `data-theme` связывает значение с CSS-стилями.
- **TODO:** Нет открытых решений по структуре ThemeContext.

## 2026-12-25 — Theme toggle and styles

- **Did:** Выбран отдельный `src/theme/ThemeToggle.tsx`; CSS-переменные обеих тем будут размещены в `src/index.css`.
- **Options considered:** Для кнопки — отдельный компонент или часть шапки; для стилей — отдельный CSS-файл или секция в `index.css`. Критерии: изоляция кнопки для unit-тестирования и простота использования стилей без лишнего импорта.
- **Decision & justification:** «Для пары десятков переменных `index.css` — самый чистый вариант без лишнего импорта». «Изолированный компонент кнопки гораздо проще покрыть отдельным unit-тестом».
- **Concepts explained:** Отдельный компонент создаёт изолируемую границу для теста; глобальные CSS-переменные доступны стилям приложения без дополнительной организации по импорту.
- **TODO:** Реализация компонента и stylesheet завершена — см. запись `Theme implementation`.

## 2026-12-28 — Theme implementation

- **Did:** Реализованы `ThemeProvider`/`useTheme`, переключатель в `Header`, CSS-переменные светлой и тёмной темы в `src/index.css` и подключение Provider/stylesheet в entry point. Атрибут темы синхронизируется в `useEffect`; выбор переключателя проверяется тестом `App`.
- **Options considered:** Реализация следует ранее записанным решениям: ThemeContext отдельным модулем; отдельный `ThemeToggle`; CSS в `index.css`. Проверки: тестирование через React Testing Library, strict TypeScript и production build.
- **Decision & justification:** Реализация выполнена студентом на основе решений и обоснований в записях `Theme Context vs cart store`, `ThemeContext module layout` и `Theme toggle and styles`.
- **Concepts explained:** Provider оборачивает `App`; тестовый helper оборачивает компоненты Provider-ом; видимый текст кнопки служит её accessible name.
- **TODO:** Нет открытых пунктов по реализации темы.

## 2026-12-28 — Product data source

- **Did:** Для начального значения `products` выбран прямой импорт локального `src/data/products.json` в `useProductsStore`.
- **Options considered:** Локальный JSON или получение каталога через FakeStore API. Критерии: требования Task 3, необходимость fetch/loading/error и сетевых моков в тестах. Чтение: `docs/TASK.md` → What you'll build.
- **Decision & justification:** «`docs/TASK.md` явно разрешает локальный JSON вместо FakeStore API. Task 3 — про управление состоянием (стор, Context, тесты), а не про загрузку данных. Прямой импорт снимает необходимость в `fetch`, `loading`/`error` и моках сети в тестах».
- **Concepts explained:** Статические локальные данные можно импортировать как начальное состояние store, не добавляя сетевую загрузку.
- **TODO:** Структура и типы JSON сверены с `Product` — см. `Products store implementation`.

## 2026-12-28 — Products store implementation

- **Did:** Реализован `src/products/useProductsStore.ts`: `Product` соответствует полям JSON, начальный `products` импортируется из `src/data/products.json`, `setProducts` заменяет массив, `selectAllProducts` возвращает текущую ссылку на `state.products`. Добавлены тестовая фабрика `makeProduct` и три unit-теста. После ревью опечатка в каталоге `prodycts` исправлена на `products`.
- **Options considered:** Реализация следует решениям о типах рядом с владельцем, форме `Product[]`, прямом импорте JSON и селекторе каталога. В тестах фабрика вместо приведения типа (`as`); для обновления — замена массива без мутирующих операций.
- **Decision & justification:** Реализацию выполнил студент на основе ранее записанных решений о форме products-store и источнике данных.
- **Concepts explained:** Фабрика создаёт строго типизированные тестовые продукты; селектор может возвращать исходную ссылку на массив без его преобразования.
- **TODO:** Проверка выполнена после переименования: 20 записей JSON совпадают с формой `Product`; тесты store прошли (3/3), `tsc --noEmit` прошёл. Открытых пунктов для этой реализации нет.

## 2026-12-29 — CartBadge implementation

- **Did:** `CartBadge` добавлен в `Header`; компонент подписан на `selectCount`, не рендерится при нулевом значении и использует семантический `<output>` с `data-testid` и `aria-label`. Тест проверяет отсутствие badge при пустой корзине и доступное имя/значение через `getByRole('status', { name: ... })` при count 1 и 2.
- **Options considered:** Для доступности — несемантический `span` с явным `role="status"` или HTML `output` с собственной status-семантикой; для пустой корзины — отображать ноль или не рендерить badge. Критерии: семантическая роль без избыточного атрибута и объявление динамического количества assistive technology.
- **Decision & justification:** После замечания линтера студент заменил `<span role="status">` на `<output>`, поскольку output имеет встроенную роль status; accessible name по-прежнему задаётся через `aria-label`. Пустая корзина по-прежнему проверяется как отсутствие badge в документе.
- **Concepts explained:** HTML `output` семантически представляет результат и имеет status role; role-based query проверяет доступное имя, а не только наличие атрибута.
- **TODO:** Проверки после замены: CartBadge tests — 2/2 passed; Oxlint и `tsc --noEmit` прошли. В CartBadge-файлах не обнаружено `any`, `@ts-ignore` или прямых DOM-операций.

## 2026-12-29 — ProductCard implementation

- **Did:** Реализована карточка продукта с подпиской на `selectItemQuantity` для текущего `product.id`; при добавлении в cart передаются только `id`, `title`, `price`. Цена отображается с двумя знаками после десятичной точки, изображение имеет `alt`, кнопка задана как `type="button"`.
- **Options considered:** Реализация следует ранее записанному UI-плану. Для цены применён фиксированный формат с двумя десятичными знаками; проверка включает целое значение.
- **Decision & justification:** Реализацию выполнил студент в соответствии с планом ProductCard и контрактом cart-store; тесты покрывают рендер, добавление товара и отображение его количества.
- **Concepts explained:** Селектор количества возвращает число для выборочной подписки; `toFixed(2)` отображает денежное значение с двумя десятичными цифрами.
- **TODO:** Проверки: ProductCard tests — 4/4 passed; Oxlint завершился без предупреждений; `tsc --noEmit` прошёл. Открытых пунктов для ProductCard нет.

## 2026-12-30 — CartFlyout implementation

- **Did:** Реализирован `CartFlyout` с отдельными подписками на `items`, `selectTotal` и `selectCount`, заголовком с плюрализацией, empty state, позициями, total с двумя десятичными знаками и кнопками изменения/удаления. `aria-label` кнопок `+`/`−` включает видимый символ для Label in Name. Добавлен тест уменьшения quantity с 2 до 1; запросы тестов обновлены под итоговые accessible names.
- **Options considered:** Реализация следует UI-плану с отдельными selector subscriptions; для уменьшения количества отдельно проверены два граничных исхода: уменьшение положительного количества и удаление при quantity 1. Критерии: отсутствие `Object.is`-ловушек, доступные имена кнопок и правильный cart state после действия.
- **Decision & justification:** Реализацию выполнил студент согласно записанному UI-плану. Видимые символы `+` и `−` включены в accessible names; количество 1 при уменьшении удаляет товар, а количество 2 уменьшается до 1.
- **Concepts explained:** Отдельные селекторы на стабильную ссылку массива и числовые примитивы избегают нестабильного результата; доступное имя включает видимую подпись для Label in Name.
- **TODO:** Проверки после обновления: CartFlyout tests — 7/7 passed; Oxlint и `tsc --noEmit` прошли без замечаний. Реализация CartFlyout завершена.

## 2026-12-30 — App integration tests

- **Did:** App собирает `Header`, `ProductsList` внутри `<main>` и `CartFlyout` снаружи `<main>`; `ThemeProvider` остаётся в entry point. Интеграционные тесты используют `renderWithProviders` и локальные `mockProducts`, проверяют композицию и путь добавления товара до обновления badge и flyout.
- **Options considered:** Архитектура App не менялась; тесты проверяют ранее выбранную композицию. Для fixture использованы локальные mock-товары вместо `products.json`, для Provider — общий test helper. Критерии: изолируемость тестов и проверка взаимодействия компонентов без зависимости от production fixture.
- **Decision & justification:** App был реализован ранее; текущие изменения добавляют интеграционные проверки переключения темы, состава UI и добавления товара с обновлением badge/count и total.
- **Concepts explained:** `renderWithProviders` обеспечивает Context для теста без повторного Provider в App; `getAllByRole("article")` соответствует семантическим article-карточкам ProductCard.
- **TODO:** Проверки: App tests — 3/3 passed; Oxlint и `tsc --noEmit` прошли. `beforeEach` сбрасывает products/cart stores, localStorage и `data-theme`; прямое DOM-обращение используется только тестом для очистки атрибута темы, не в runtime-компонентах.

## 2026-12-30 — E2E scenarios and navigation interpretation

- **Did:** Проверены четыре Playwright-сценария: добавление товара, изменение quantity, persistence после reload и переключение темы. В сценариях, использующих название товара, добавлена проверка, что title не пустой.
- **Options considered:** Для формулировки Task 3 «persists across navigation» рассмотрены отдельный переход между маршрутами и текущая одностраничная композиция без роутера. Task 3 не требует добавления маршрутизации; `Header`, `ProductsList` и `CartFlyout` смонтированы в корневом `App`.
- **Decision & justification:** «В одностраничном приложении navigation трактуется как persistence после reload и сохранение `CartFlyout` в корневой композиции во время работы приложения. Отдельного in-app перехода между страницами нет, поэтому E2E не проверяет переход между маршрутами. Если в Task 4 появится роутинг (например, детальные страницы товаров), E2E-сценарий навигации будет добавлен».
- **Concepts explained:** Feature 7 (persistence across reloads) проверяется напрямую сценарием `Persist across reload`. Features 4/9 покрыты частично: persistence после reload и корневое размещение flyout, но без отдельного теста смены маршрута.
- **TODO:** E2E запущены против built app: 4/4 passed. При появлении маршрутизации добавить сценарий, который меняет маршрут и проверяет сохранность корзины.
