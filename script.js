(function () {
    'use strict';

    // Old single-page links (/#drone, /#about ...) -> their new real URLs.
    var LEGACY = {
        'drone': '/works/trompe-loeil-drone/',
        'bibliomancy': '/works/wikimancy/',
        'works-and-days': '/works/works-and-days/',
        'GMO-Tomato': '/works/gmo-tomato/',
        'thresh': '/works/thresh/',
        'claustrum': '/works/claustrum/',
        'eliza': '/works/eliza/',
        'body-in-flux': '/works/body-in-flux/',
        'stasis': '/works/stasis/',
        'effigy-1': '/works/effigy-1/',
        'grafting': '/works/grafting/',
        'adornations': '/works/adornations/',
        'research-nepenthe': '/research/nepenthe/',
        'research-AHNSLAYBLEFM': '/research/ahnslayblefm/',
        'research-Fediverse': '/research/fediverse/',
        'about': '/about/',
        'about-section': '/about/',
        'contact': '/contact/',
        'contact-section': '/contact/'
    };

    var path = window.location.pathname;
    if ((path === '/' || path === '/index.html') && window.location.hash) {
        var legacyKey;
        try { legacyKey = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { legacyKey = ''; }
        if (Object.prototype.hasOwnProperty.call(LEGACY, legacyKey)) {
            window.location.replace(LEGACY[legacyKey]);
            return;
        }
    }

    var STORE_KEY = 'wjss-clicked';
    var MOBILE_QUERY = '(max-width: 768px)';

    function isMobile() {
        return window.matchMedia(MOBILE_QUERY).matches;
    }

    // ---- "Clicked" (purple) state -------------------------------------------
    // Remembered across pages for the current visit only: it resets when the
    // page is reloaded or the site is entered from outside.
    function isFreshVisit() {
        try {
            var nav = performance.getEntriesByType('navigation')[0];
            if (nav && nav.type === 'reload') { return true; }
            if (!document.referrer) { return true; }
            return new URL(document.referrer).origin !== window.location.origin;
        } catch (e) {
            return true;
        }
    }

    function readClicked() {
        try {
            return JSON.parse(window.sessionStorage.getItem(STORE_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    function writeClicked(list) {
        try { window.sessionStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* storage unavailable */ }
    }

    function elementForKey(key) {
        if (key.charAt(0) === '/') {
            return document.querySelector('#menu a[href="' + key + '"]');
        }
        return document.getElementById(key);
    }

    function paint(list) {
        list.forEach(function (key) {
            var el = elementForKey(key);
            if (el) { el.classList.add('clicked'); }
        });
    }

    function remember(keys) {
        var list = readClicked();
        keys.forEach(function (key) {
            if (list.indexOf(key) === -1) { list.push(key); }
        });
        writeClicked(list);
        paint(list);
    }

    // ---- Sidebars -----------------------------------------------------------
    function listEl(name) { return document.getElementById(name + '-list'); }

    // While a list is open, mark the page so the home page's small grey text
    // can step aside on phones (it is pinned to the bottom of the screen and
    // would otherwise sit on top of the opened list).
    function syncListState() {
        var open = ['works', 'research'].some(function (name) {
            var list = listEl(name);
            return list && list.style.display === 'block';
        });
        document.body.classList.toggle('list-open', open);
    }

    function closeSidebars() {
        ['works', 'research'].forEach(function (name) {
            var list = listEl(name);
            if (list) { list.style.display = 'none'; }
        });
        syncListState();
    }

    function toggleSidebar(name) {
        var list = listEl(name);
        var other = listEl(name === 'works' ? 'research' : 'works');
        if (!list) { return; }
        if (other) { other.style.display = 'none'; }
        list.style.display = list.style.display === 'block' ? 'none' : 'block';
        syncListState();
        remember([name + '-btn']);
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (isFreshVisit()) { writeClicked([]); }
        paint(readClicked());

        var section = document.body.getAttribute('data-section');

        // On a work / research page, keep its sidebar open on desktop so you can
        // hop between items. On phones it stays closed so the content is visible.
        closeSidebars();
        if (!isMobile() && (section === 'works' || section === 'research')) {
            listEl(section).style.display = 'block';
            syncListState();
        }

        ['works', 'research'].forEach(function (name) {
            var btn = document.getElementById(name + '-btn');
            if (!btn) { return; }
            btn.addEventListener('click', function () { toggleSidebar(name); });
            btn.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggleSidebar(name);
                }
            });
        });

        // Normal links navigate to the new page; just remember what was clicked.
        document.querySelectorAll('#works-list a').forEach(function (a) {
            a.addEventListener('click', function () { remember([a.getAttribute('href'), 'works-btn']); });
        });
        document.querySelectorAll('#research-list a').forEach(function (a) {
            a.addEventListener('click', function () { remember([a.getAttribute('href'), 'research-btn']); });
        });
        ['about-btn', 'contact-btn'].forEach(function (id) {
            var a = document.getElementById(id);
            if (a) { a.addEventListener('click', function () { remember([id]); }); }
        });
    });
})();
