const VISITED_PURPLE = '#551A8B';

// True while the page is restoring a view from the URL on load, so that
// reloading never shows items as already visited.
let restoringFromUrl = false;

function markClicked(item) {
    if (!item || restoringFromUrl) {
        return;
    }
    item.classList.add('clicked');
    item.style.color = VISITED_PURPLE;
}

function hideAllViews() {
    document.querySelectorAll('.work-content, .research-content').forEach(element => {
        element.style.display = 'none';
    });
    const researchBox = document.getElementById('research-box');
    if (researchBox) {
        researchBox.style.display = 'none';
    }
}

function closeSidebars() {
    ['works-list', 'research-list'].forEach(id => {
        const list = document.getElementById(id);
        if (list) {
            list.style.display = 'none';
        }
    });
}

// On phones the sidebar sits inline above the content, so collapse it once
// a choice is made and the content is visible right below the menu.
function collapseSidebarOnMobile() {
    if (window.matchMedia('(max-width: 768px)').matches) {
        closeSidebars();
    }
}

function linkForHash(containerSelector, hash) {
    return [...document.querySelectorAll(`${containerSelector} a`)].find(link => {
        return link.getAttribute('href') === `#${hash}`;
    });
}

function rememberLink(event) {
    event.preventDefault();
    markClicked(event.currentTarget);

    const hash = event.currentTarget.getAttribute('href');
    if (hash && hash !== '#' && window.location.hash !== hash) {
        window.history.pushState(null, '', hash);
    }
    applyRouteFromUrl();
}

function toggleWorks() {
    const worksList = document.getElementById('works-list');
    const researchList = document.getElementById('research-list');
    const worksButton = document.getElementById('works-btn');

    if (researchList.style.display === 'block') {
        researchList.style.display = 'none';
    }
    worksList.style.display = worksList.style.display === 'block' ? 'none' : 'block';
    markClicked(worksButton);
}

function toggleResearch() {
    const researchList = document.getElementById('research-list');
    const worksList = document.getElementById('works-list');
    const researchButton = document.getElementById('research-btn');

    if (worksList.style.display === 'block') {
        worksList.style.display = 'none';
    }
    researchList.style.display = researchList.style.display === 'block' ? 'none' : 'block';
    markClicked(researchButton);
}

function showWork(workId) {
    const selectedWork = document.getElementById(workId);
    if (!selectedWork) {
        return;
    }

    hideAllViews();
    selectedWork.style.display = 'block';
    markClicked(linkForHash('#works-list', workId));
    markClicked(document.getElementById('works-btn'));
    collapseSidebarOnMobile();
}

function showAbout() {
    hideAllViews();
    closeSidebars();
    document.getElementById('about-section').style.display = 'block';
    markClicked(document.getElementById('about-btn'));
}

function showContact() {
    hideAllViews();
    closeSidebars();
    document.getElementById('contact-section').style.display = 'block';
    markClicked(document.getElementById('contact-btn'));
}

function showResearch(researchId) {
    const selectedResearch = document.getElementById(researchId);
    const researchBox = document.getElementById('research-box');

    hideAllViews();
    if (selectedResearch) {
        researchBox.innerHTML = selectedResearch.innerHTML;
    } else {
        researchBox.innerHTML = '<p>Select a research topic to view details.</p>';
    }
    researchBox.style.display = 'block';
    markClicked(linkForHash('#research-list', researchId));
    markClicked(document.getElementById('research-btn'));
    collapseSidebarOnMobile();
}

function applyRouteFromUrl() {
    let route;
    try {
        route = decodeURIComponent(window.location.hash.slice(1));
    } catch (error) {
        return;
    }

    if (!route) {
        hideAllViews();
        return;
    }
    if (route === 'about' || route === 'about-section') {
        showAbout();
        return;
    }
    if (route === 'contact' || route === 'contact-section') {
        showContact();
        return;
    }

    const target = document.getElementById(route);
    if (!target) {
        return;
    }
    if (target.classList.contains('work-content')) {
        showWork(route);
    } else if (target.classList.contains('research-content') && route !== 'research-box') {
        showResearch(route);
    }
}

function repairBibliomancyMarkup() {
    const bibliomancy = document.getElementById('bibliomancy');
    const worksContainer = document.getElementById('work-content');

    if (!bibliomancy || !worksContainer) {
        return;
    }

    [...bibliomancy.querySelectorAll('.work-content, .research-content')]
        .filter(element => element !== bibliomancy)
        .forEach(element => worksContainer.appendChild(element));

    const workBox = bibliomancy.querySelector('.work-box');
    const frameWrapper = workBox && workBox.querySelector(':scope > div');

    if (frameWrapper) {
        [...frameWrapper.querySelectorAll(':scope > p')]
            .forEach(paragraph => frameWrapper.after(paragraph));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    repairBibliomancyMarkup();
    document.getElementById('header-title').style.color = '#000000';

    document.querySelectorAll('#works-list a, #research-list a, #about-btn, #contact-btn')
        .forEach(link => link.addEventListener('click', rememberLink));

    restoringFromUrl = true;
    applyRouteFromUrl();
    restoringFromUrl = false;
});

window.addEventListener('hashchange', applyRouteFromUrl);
