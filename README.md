# SabyHelpers

Tampermonkey-скрипт с панелью управления отладочными флагами Saby на тестовых стендах:

- `s3debug` — включение подробного логирования для выбранных модулей;
- `s3HotReload` — управление hot-reload.

## Возможности

- Панель в правом нижнем углу страницы, не мешает работе: в свёрнутом виде — тонкая линия у края.
- Включение и выключение модулей в `s3debug` в один клик.
- Сброс всех флагов одной кнопкой.
- Управление `s3HotReload`.
- Автоматические обновления через Tampermonkey.

## Установка

1. Установите [Tampermonkey](https://www.tampermonkey.net/).
2. Откройте ссылку на скрипт:
   <https://raw.githubusercontent.com/salavat706/SabyHelper/main/SabyHelper.js>
3. В открывшемся окне Tampermonkey нажмите **Установить**.

Репозиторий: <https://github.com/salavat706/SabyHelper>

## Использование

### Панель

- В свёрнутом состоянии панель — зелёная линия 4 × 44 px у правого края внизу.
- Наведите мышь на линию — панель раскроется; уберите мышь — свернётся.
- Если при загрузке страницы в `s3debug` уже есть модули, панель открыта сразу. После первого ухода мыши она сворачивается и дальше работает по наведению.

### Модули

- Сверху отображаются модули, которые сейчас активны в `s3debug` (зелёные).
- Кнопка **🔽** показывает полный список модулей. Неактивные — серые.
- Клик по модулю сразу включает/выключает его в cookie `s3debug`.
- Чтобы приложение применило изменения, перезагрузите страницу кнопкой **✅** (или вручную).

### Кнопки нижней панели

| Кнопка | Действие |
| --- | --- |
| ✅ | Применить: перезагрузить страницу |
| ❌ | Удалить `s3debug` и `s3HotReload`, затем перезагрузить |
| 🔥 | Включить/выключить `s3HotReload` (значение `3001`) |
| 🔽 / 🔼 | Показать/скрыть полный список модулей |

### Cookie

- `s3debug` — имена модулей через запятую, например `CACore,CAOnlineRU`.
- `s3HotReload=3001` — признак включённого hot-reload.
- Cookie сессионные, host-only (без `Domain`), `Path=/`, `SameSite=Lax`.

### Переход по страницам (`goPage`)

В консоли разработчика:

```js
SabyHelper.goPage('pageName');
```

Доступен и короткий алиас `goPage('pageName')`, если страница его не использует. Хелпер работает только внутри приложения Saby — ему нужен AMD-загрузчик `require` и модуль `Router/router`.

## Поддерживаемые стенды

Скрипт срабатывает на `http` и `https` и только в top-frame (`@noframes`):

- `pre-test-trust.saby.ru`, `pre-test-online.saby.ru`, `pre-test-ca.saby.ru`
- `test-trust.saby.ru`, `test-online.saby.ru`, `test-ca.saby.ru`
- `fix-trust.saby.ru`, `fix-online.saby.ru`, `fix-ca.saby.ru`
- `ca.fix.tm.local`

## Базовые модули

`CACore`, `CAInside`, `CAOnline`, `CAOnlineRU`, `CAWizard`, `Controls`, `Controls-DataEnv`, `Controls-ListEnv`, `Cryptography`, `DOCVIEW`, `DOCVIEW3Core`, `Types`, `UnqualifiedPetition`.

## Обновление

Tampermonkey периодически проверяет обновления по `@updateURL`:

```text
https://raw.githubusercontent.com/salavat706/SabyHelper/main/SabyHelper.js
```

Вручную: открыть raw-ссылку из раздела «Установка» — Tampermonkey предложит обновить скрипт.

При выпуске изменений поднимайте `@version` в шапке и пушьте в `main`.

## Разработка

- Весь скрипт — один файл [`SabyHelper.js`](SabyHelper.js), сборка не нужна.
- Проверка синтаксиса:

  ```bash
  node --check SabyHelper.js
  ```

- Метаданные Tampermonkey (`@version`, `@updateURL`, `@downloadURL`, `@match`) находятся в шапке файла.
