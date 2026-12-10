// ==UserScript==
// @name         SabyHelpers
// @namespace    http://tampermonkey.net
// @version      2026-12-10.1
// @description  Панель управления s3debug / s3HotReload
// @author       salavat706
// @homepageURL  https://github.com/salavat706/SabyHelper
// @supportURL   https://github.com/salavat706/SabyHelper/issues
// @updateURL    https://raw.githubusercontent.com/salavat706/SabyHelper/main/SabyHelper.js
// @downloadURL  https://raw.githubusercontent.com/salavat706/SabyHelper/main/SabyHelper.js
// @match        *://pre-test-trust.saby.ru/*
// @match        *://pre-test-online.saby.ru/*
// @match        *://pre-test-ca.saby.ru/*
// @match        *://test-trust.saby.ru/*
// @match        *://test-online.saby.ru/*
// @match        *://test-ca.saby.ru/*
// @match        *://fix-trust.saby.ru/*
// @match        *://fix-online.saby.ru/*
// @match        *://fix-ca.saby.ru/*
// @match        *://ca.fix.tm.local/*
// @grant        none
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    const baseModules = [
        'CACore',
        'CAInside',
        'CAOnline',
        'CAOnlineRU',
        'CAWizard',
        'Controls',
        'Controls-DataEnv',
        'Controls-ListEnv',
        'Cryptography',
        'DOCVIEW',
        'DOCVIEW3Core',
        'Types',
        'UnqualifiedPetition'
    ];


    /*
     * =========================================================
     * COOKIE HELPERS
     * =========================================================
     */

    function getCookie(name) {
        if (!document.cookie) {
            return undefined;
        }

        for (const part of document.cookie.split(';')) {
            const eq = part.indexOf('=');

            if (eq > 0 && part.slice(0, eq).trim() === name) {
                return part.slice(eq + 1);
            }
        }

        return undefined;
    }


    function setCookie(name, value) {
        // Без Max-Age — cookie сессионная. Domain не задаём:
        // пишем в точный хост страницы.
        document.cookie =
            `${name}=${value}; Path=/; SameSite=Lax`;
    }


    function deleteCookie(name) {
        document.cookie =
            `${name}=; Path=/; SameSite=Lax; Max-Age=0`;
    }


    /*
     * Список модулей из s3debug без пробелов,
     * пустых значений и дублей.
     */

    function getDebugModules() {
        return [...new Set(
            (getCookie('s3debug') || '')
                .split(',')
                .map(value => value.trim())
                .filter(Boolean)
        )];
    }


    /*
     * =========================================================
     * СТИЛИ
     * =========================================================
     */

    const styleText = `
        /*
         * =========================================================
         * КОРНЕВОЙ КОНТЕЙНЕР
         * =========================================================
         *
         * Нулевого размера, чтобы в свёрнутом состоянии
         * не перехватывать клики по странице.
         */

        #saby-helpers-root {
            position: fixed;
            right: 0;
            bottom: 15px;

            z-index: 2147483647;

            width: 0;
            height: 0;

            font-family: "TensorFont", sans-serif;
            user-select: none;
        }


        /*
         * =========================================================
         * ЛИНИЯ
         * =========================================================
         *
         * Видна, когда панель свёрнута.
         * Наведение на неё раскрывает панель.
         */

        .saby-line {
            position: absolute;
            right: 0;
            bottom: 0;

            width: 4px;
            height: 44px;

            background: rgba(40, 167, 69, 0.8);

            border-radius: 4px 0 0 4px;

            box-shadow:
                -2px 0 6px rgba(0, 0, 0, 0.25);

            cursor: pointer;
        }


        /*
         * =========================================================
         * ПАНЕЛЬ
         * =========================================================
         *
         * Свёрнута — полностью за правым краем экрана.
         */

        .saby-panel-body {
            position: absolute;
            right: 0;
            bottom: 0;

            display: flex;
            flex-direction: column;
            gap: 2px;

            width: max-content;
            max-width: none;

            background: rgb(255, 255, 255);

            padding: 4px 8px 4px 4px;

            border: 1px solid rgba(0, 0, 0, 0.2);
            border-right: none;

            border-radius: 6px 0 0 6px;

            box-shadow:
                -4px 4px 12px rgba(0, 0, 0, 0.25);

            transform: translateX(100%);
            visibility: hidden;

            transition:
                transform 0.2s ease-in-out,
                visibility 0s linear 0.2s;
        }


        /*
         * Раскрытая панель: по наведению мыши
         * или принудительно классом saby-panel-open.
         */

        #saby-helpers-root:hover .saby-panel-body,
        #saby-helpers-root.saby-panel-open .saby-panel-body {
            transform: translateX(0);
            visibility: visible;

            transition:
                transform 0.2s ease-in-out,
                visibility 0s;
        }


        /*
         * =========================================================
         * МОДУЛИ
         * =========================================================
         */

        .saby-helpers-hidden {
            display: none !important;
        }

        .saby-text-item {
            cursor: pointer;

            font-size: 11px;

            background: transparent;
            border: none;

            padding: 2px 4px;

            text-align: left;

            white-space: nowrap;

            width: max-content;
            min-width: 100%;

            box-sizing: border-box;

            outline: none;

            display: block;
        }


        .saby-text-success {
            color: #28a745;
            font-weight: bold;
        }

        .saby-text-unaccented {
            color: #888;
            font-weight: normal;
        }


        /*
         * =========================================================
         * НИЖНЯЯ ПАНЕЛЬ
         * =========================================================
         */

        .saby-bottom-bar {
            display: flex;

            align-items: center;
            justify-content: space-between;

            gap: 12px;

            margin-top: 4px;
            padding-top: 4px;

            border-top:
                1px solid rgba(0, 0, 0, 0.05);
        }


        .saby-left-actions {
            display: flex;

            align-items: center;

            gap: 8px;
        }


        .saby-action-btn {
            font-size: 10px;

            cursor: pointer;

            background: transparent;
            border: none;

            padding: 0 2px;

            opacity: 0.7;

            white-space: nowrap;
        }

        .saby-action-btn:hover {
            opacity: 1;
        }


        /*
         * =========================================================
         * HOT RELOAD
         * =========================================================
         */

        .saby-hot-btn {
            font-size: 11px;

            cursor: pointer;

            background: transparent;
            border: none;

            padding: 0 2px;

            filter: grayscale(1);

            opacity: 0.5;

            transition:
                filter 0.15s,
                opacity 0.15s;
        }

        .saby-hot-btn.saby-hot-active {
            filter: grayscale(0);

            opacity: 1;
        }


        /*
         * =========================================================
         * КНОПКА ПОКАЗА/СКРЫТИЯ СПИСКА
         * =========================================================
         */

        .saby-toggle-btn {
            font-size: 10px;

            cursor: pointer;

            color: #888;

            background: transparent;
            border: none;

            padding: 0 4px;

            text-align: center;
        }

        .saby-toggle-btn:hover {
            color: #333;
        }
    `;


    /*
     * =========================================================
     * ИНИЦИАЛИЗАЦИЯ
     * =========================================================
     */

    const init = () => {
        if (!document.body || document.getElementById('saby-helpers-root')) {
            return;
        }

        /*
         * Стили
         */

        const style = document.createElement('style');
        style.textContent = styleText;
        document.head.appendChild(style);


        /*
         * Корень
         */

        const mainBlock = document.createElement('div');
        mainBlock.id = 'saby-helpers-root';


        /*
         * Линия
         */

        const line = document.createElement('div');
        line.className = 'saby-line';
        line.title = 'SabyHelpers';


        /*
         * Тело панели
         */

        const panelBody = document.createElement('div');
        panelBody.className = 'saby-panel-body';


        /*
         * Контейнеры модулей
         */

        const activeCont = document.createElement('div');

        const hiddenCont = document.createElement('div');
        hiddenCont.className = 'saby-helpers-hidden';


        /*
         * =========================================================
         * СОЗДАНИЕ МОДУЛЯ
         * =========================================================
         */

        function createItem(module, isInitiallyActive) {
            const item = document.createElement('button');

            item.type = 'button';
            item.className = 'saby-text-item';

            // textContent, а не innerHTML: значение приходит из cookie
            item.textContent = module;

            item.classList.add(
                isInitiallyActive
                    ? 'saby-text-success'
                    : 'saby-text-unaccented'
            );


            item.onclick = (event) => {
                event.stopPropagation();

                const debugs = getDebugModules();
                const isActive = debugs.includes(module);

                const next = isActive
                    ? debugs.filter(m => m !== module)
                    : [...debugs, module];


                if (next.length) {
                    setCookie('s3debug', next.join(','));
                } else {
                    deleteCookie('s3debug');
                }


                item.classList.toggle('saby-text-success', !isActive);
                item.classList.toggle('saby-text-unaccented', isActive);
            };


            return item;
        }


        /*
         * =========================================================
         * НИЖНЯЯ ПАНЕЛЬ
         * =========================================================
         */

        const bottomBar = document.createElement('div');
        bottomBar.className = 'saby-bottom-bar';


        const leftActions = document.createElement('div');
        leftActions.className = 'saby-left-actions';


        /*
         * APPLY
         */

        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.textContent = '✅';
        applyBtn.className = 'saby-action-btn';
        applyBtn.title = 'Применить и перезагрузить страницу';


        /*
         * RESET
         */

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.textContent = '❌';
        resetBtn.className = 'saby-action-btn';
        resetBtn.title = 'Сбросить все и перезагрузить страницу';


        /*
         * HOT
         */

        const hotBtn = document.createElement('button');
        hotBtn.type = 'button';
        hotBtn.textContent = '🔥';
        hotBtn.className = 'saby-hot-btn';
        hotBtn.title = 'Переключить s3HotReload';


        if (getCookie('s3HotReload') !== undefined) {
            hotBtn.classList.add('saby-hot-active');
        }


        /*
         * TOGGLE MODULES
         */

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.textContent = '🔽';
        toggleBtn.className = 'saby-toggle-btn';
        toggleBtn.title = 'Показать/скрыть список модулей';


        /*
         * =========================================================
         * ОБРАБОТЧИКИ
         * =========================================================
         */

        applyBtn.onclick = (event) => {
            event.stopPropagation();
            location.reload();
        };


        hotBtn.onclick = (event) => {
            event.stopPropagation();

            if (getCookie('s3HotReload') !== undefined) {
                deleteCookie('s3HotReload');
                hotBtn.classList.remove('saby-hot-active');
            } else {
                setCookie('s3HotReload', '3001');
                hotBtn.classList.add('saby-hot-active');
            }
        };


        resetBtn.onclick = (event) => {
            event.stopPropagation();

            deleteCookie('s3debug');
            deleteCookie('s3HotReload');

            location.reload();
        };


        toggleBtn.onclick = (event) => {
            event.stopPropagation();

            const isHidden =
                hiddenCont.classList.toggle('saby-helpers-hidden');

            toggleBtn.textContent = isHidden ? '🔽' : '🔼';
        };


        /*
         * =========================================================
         * СБОРКА НИЖНЕЙ ПАНЕЛИ
         * =========================================================
         */

        leftActions.append(applyBtn, resetBtn, hotBtn);
        bottomBar.append(leftActions, toggleBtn);


        /*
         * =========================================================
         * СПИСКИ МОДУЛЕЙ
         * =========================================================
         */

        const activeModules = getDebugModules();


        // Активные модули из cookie
        activeModules.forEach(mod => {
            activeCont.appendChild(createItem(mod, true));
        });


        // Остальные модули — в скрытый список
        baseModules.forEach(mod => {
            if (!activeModules.includes(mod)) {
                hiddenCont.appendChild(createItem(mod, false));
            }
        });


        /*
         * =========================================================
         * СБОРКА ПАНЕЛИ
         * =========================================================
         */

        panelBody.append(activeCont, hiddenCont, bottomBar);

        mainBlock.append(line, panelBody);

        document.body.appendChild(mainBlock);


        /*
         * Если в cookie уже есть активные модули —
         * показываем панель раскрытой.
         *
         * После первого ухода мыши класс снимается,
         * и дальше панель работает по наведению.
         */

        if (activeModules.length) {
            mainBlock.classList.add('saby-panel-open');

            mainBlock.addEventListener('mouseleave', () => {
                mainBlock.classList.remove('saby-panel-open');
            }, { once: true });
        }
    };


    /*
     * =========================================================
     * ЗАПУСК
     * =========================================================
     */

    if (document.readyState === 'complete') {
        init();
    } else {
        window.addEventListener('load', init);
    }


    /*
     * =========================================================
     * GO PAGE
     * =========================================================
     */

    function goPage(page) {
        if (typeof require !== 'function') {
            console.warn(
                '[SabyHelpers] require() недоступен — goPage работает только внутри приложения Saby'
            );
            return;
        }

        require(
            ['Router/router'],
            ({ getRootRouter }) => {

                getRootRouter().navigate({
                    state: `page/${page}`
                });

            }
        );
    }


    window.SabyHelper = { goPage };

    // Оставляем и короткий алиас, если он ещё не занят страницей
    if (typeof window.goPage === 'undefined') {
        window.goPage = goPage;
    }

})();
