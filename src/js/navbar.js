// Below $nav-expands the menu is a popover, so it opens and closes without JS
(() => {
  const menus = document.getElementsByClassName("navbar-menu");

  // The CSS decides whether the menu is a fixed drawer or part of the bar.
  // It's only a popover while it's a drawer; removing the attribute also closes it.
  const syncMenus = () => {
    for (const menu of menus) {
      const isDrawer = getComputedStyle(menu).position === "fixed";
      menu.toggleAttribute("popover", isDrawer);
    }
  };
  document.addEventListener("DOMContentLoaded", syncMenus);
  window.addEventListener("load", syncMenus);
  window.addEventListener("resize", syncMenus);

  // Close the drawer when focus moves to the page behind it
  document.addEventListener("focusin", (event) => {
    const menu = document.querySelector(".navbar-menu:popover-open");
    if (menu && !menu.contains(event.target)) menu.hidePopover();
  });

  // In the drawer each submenu gets a button, so the parent link stays a link
  document.addEventListener("DOMContentLoaded", () => {
    for (const link of document.querySelectorAll(
      ".navbar-menu li:has(> ul) > a",
    )) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "submenu-toggle";
      button.setAttribute("aria-label", link.textContent.trim());
      button.setAttribute("aria-expanded", "false");
      link.after(button);
    }
  });

  const toggleSubmenu = (button) => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
  };

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".submenu-toggle");
    if (button) {
      toggleSubmenu(button);
      return;
    }

    const link = event.target.closest(".navbar-menu:popover-open a");
    if (!link) return;

    // A parent with nowhere to go opens its submenu instead
    const hasPage = !["", "#", null].includes(link.getAttribute("href"));
    if (!hasPage && link.nextElementSibling?.matches(".submenu-toggle")) {
      event.preventDefault();
      toggleSubmenu(link.nextElementSibling);
      return;
    }

    // Links to a section of this page don't load a new one, so close the menu
    const isSamePage = link.href.split("#")[0] === location.href.split("#")[0];
    if (link.hash && isSamePage) link.closest(".navbar-menu").hidePopover();
  });
})();
