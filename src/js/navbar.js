// Below $nav-expands the menu is a popover, so it opens and closes without JS
(() => {
  const menus = document.getElementsByClassName("navbar-menu");

  const submenuOf = (button) =>
    button.parentElement.querySelector(":scope > ul, :scope > .submenu");

  // Every change goes through here, so jfSubmenuOpened / jfSubmenuClosed always fire
  const setExpanded = (button, isOpen) => {
    const wasOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(isOpen));
    if (wasOpen === isOpen) return;
    document.dispatchEvent(
      new CustomEvent(isOpen ? "jfSubmenuOpened" : "jfSubmenuClosed", {
        detail: {
          menu: button.closest(".navbar-menu"),
          button,
          submenu: submenuOf(button),
        },
      }),
    );
  };

  const closeSubmenus = (menu) => {
    for (const button of menu.querySelectorAll(".submenu-toggle"))
      setExpanded(button, false);
  };

  // Each submenu gets a button, so the parent link stays a link.
  // Skipped where the markup already has one.
  document.addEventListener("DOMContentLoaded", () => {
    let count = 0;
    for (const link of document.querySelectorAll(
      ".navbar-menu li:has(> ul, > .submenu) > a:not(:has(+ button))",
    )) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "submenu-toggle";
      button.setAttribute("aria-label", link.textContent.trim());
      button.setAttribute("aria-expanded", "false");
      link.after(button);
      const submenu = submenuOf(button);
      if (!submenu.id) submenu.id = `jf-submenu-${++count}`;
      button.setAttribute("aria-controls", submenu.id);
    }
  });

  // The CSS decides whether the menu is a fixed drawer or part of the bar.
  // It's only a popover while it's a drawer; removing the attribute also closes it.
  const syncMenus = () => {
    for (const menu of menus) {
      const isDrawer = getComputedStyle(menu).position === "fixed";
      if (menu.hasAttribute("popover") !== isDrawer) closeSubmenus(menu);
      menu.toggleAttribute("popover", isDrawer);

      // In a mega menu the button covers the link, so don't tab to both
      for (const link of menu.querySelectorAll(
        ".is-mega-menu li:not(li li) > a:has(+ .submenu-toggle)",
      )) {
        link.inert = !isDrawer;
        // An inert link can't say it's the current page, so the button does
        const current = !isDrawer && link.getAttribute("aria-current");
        if (current) link.nextElementSibling.setAttribute("aria-current", current);
        else link.nextElementSibling.removeAttribute("aria-current");
      }

      // Line a drop-down up with the end of its item if it would run off the screen
      for (const submenu of menu.querySelectorAll(
        ".navbar:not(.is-mega-menu) li:not(li li) > ul",
      )) {
        submenu.classList.remove("is-end");
        if (isDrawer) continue;
        const { left, right } = submenu.getBoundingClientRect();
        const isCutOff =
          left < 0 || right > document.documentElement.clientWidth;
        submenu.classList.toggle("is-end", isCutOff);
      }
    }
  };
  document.addEventListener("DOMContentLoaded", syncMenus);
  window.addEventListener("load", syncMenus);
  window.addEventListener("resize", syncMenus);

  // Start a drill-down menu from the top each time it opens
  document.addEventListener(
    "beforetoggle",
    (event) => {
      if (
        event.newState === "open" &&
        event.target.matches(".navbar-menu.has-drill-down")
      )
        closeSubmenus(event.target);
    },
    true,
  );

  const openPanels = () =>
    document.querySelectorAll(
      '.navbar-menu:not([popover]) li:not(li li) > .submenu-toggle[aria-expanded="true"]',
    );
  const closePanelsOutside = (target) => {
    for (const button of openPanels())
      if (!button.parentElement.contains(target)) setExpanded(button, false);
  };

  document.addEventListener("focusin", (event) => {
    // A mouse press also focuses; its click closes them, in step with the next one opening
    if (event.target.matches(":focus-visible"))
      closePanelsOutside(event.target);

    // Close the drawer when focus moves to the page behind it
    const menu = document.querySelector(".navbar-menu:popover-open");
    if (menu && !menu.contains(event.target)) menu.hidePopover();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    // The innermost open level that has focus, else whichever panel is open
    const focused = document.activeElement
      .closest('.navbar-menu:not([popover]) li:has(> [aria-expanded="true"])')
      ?.querySelector(":scope > .submenu-toggle");
    focused?.focus();
    for (const button of focused ? [focused] : openPanels())
      setExpanded(button, false);
  });

  const openSiblings = (button) =>
    [...button.parentElement.parentElement.children]
      .map((item) =>
        item.querySelector(':scope > .submenu-toggle[aria-expanded="true"]'),
      )
      .filter((other) => other && other !== button);

  let hoverTimer;
  let hoverOpened; // The button of a drop-down the mouse opened by hovering

  const toggleSubmenu = (button) => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    const isDrawer = button.closest(".navbar-menu[popover]");

    // One open at a time when it's part of the bar
    if (!isDrawer)
      for (const other of openSiblings(button)) setExpanded(other, false);

    // Clicking one that hovering opened keeps it open
    clearTimeout(hoverTimer);
    setExpanded(button, !isOpen || button === hoverOpened);
    hoverOpened = null;
    // Safari doesn't focus a clicked button, and a link with no page can't announce that it opened
    button.focus({ preventScroll: true });
    const drillDown = button.closest(".has-drill-down");
    if (drillDown) drillDown.scrollTop = 0;
  };

  // The pause stops a mouse crossing the bar from opening everything it passes
  const hoverDelay = 100;
  const onHover = ({ type, target, pointerType }) => {
    if (
      pointerType === "touch" ||
      !target.matches?.(
        ".navbar:not(.is-mega-menu) .navbar-menu:not([popover]) li:not(li li):has(> .submenu-toggle)",
      )
    )
      return;
    const button = target.querySelector(":scope > .submenu-toggle");
    // Never close one that a keyboard user is in
    const isInUse = (other) =>
      other.parentElement.querySelector(":focus-visible");
    clearTimeout(hoverTimer);

    if (type === "pointerleave") {
      hoverTimer = setTimeout(() => {
        if (button === hoverOpened && !isInUse(button))
          setExpanded(button, false);
      }, hoverDelay);
      return;
    }

    const others = openSiblings(button);
    if (button.getAttribute("aria-expanded") === "true" || others.some(isInUse))
      return;
    hoverTimer = setTimeout(
      () => {
        for (const other of others) setExpanded(other, false);
        setExpanded(button, true);
        hoverOpened = button;
      },
      others.length ? 0 : hoverDelay,
    );
  };
  // Keeps a focused link clear of the drawer's sticky header, however tall it is
  const headerSize = new ResizeObserver((entries) => {
    for (const { target, borderBoxSize } of entries)
      target.parentElement.style.scrollPaddingBlockStart = `${borderBoxSize[0].blockSize}px`;
  });

  document.addEventListener("DOMContentLoaded", () => {
    for (const menu of menus) {
      menu.addEventListener("pointerenter", onHover, true);
      menu.addEventListener("pointerleave", onHover, true);
      const header = menu.querySelector(":scope > .panel-header");
      if (header) headerSize.observe(header);
    }
  });

  document.addEventListener("click", (event) => {
    closePanelsOutside(event.target);
    if (event.defaultPrevented) return; // Handled by the theme

    const button = event.target.closest(".submenu-toggle");
    if (button) {
      toggleSubmenu(button);
      return;
    }

    const link = event.target.closest(".navbar-menu a");
    if (!link) return;
    const menu = link.closest(".navbar-menu");
    const isDrawer = menu.matches(":popover-open");

    // A parent with nowhere to go opens its submenu instead
    const hasPage = !["", "#", null].includes(link.getAttribute("href"));
    const toggle = link.parentElement.querySelector(":scope > .submenu-toggle");
    if (!hasPage && toggle?.offsetWidth) {
      event.preventDefault();
      toggleSubmenu(toggle);
      return;
    }

    // Links to a section of this page don't load a new one, so close the menu
    const isSamePage = link.href.split("#")[0] === location.href.split("#")[0];
    if (!link.hash || !isSamePage) return;
    if (isDrawer) menu.hidePopover();
    else closeSubmenus(menu);
  });
})();
