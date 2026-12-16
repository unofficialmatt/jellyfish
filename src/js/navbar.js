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

  document.addEventListener("click", (event) => {
    const link = event.target.closest(".navbar-menu:popover-open a");
    if (!link) return;

    // The first tap on a parent link opens its submenu and the second follows it
    if (
      link.matches(
        "li.has-children > a:not(.clicked), li.menu-item-has-children > a:not(.clicked)",
      )
    ) {
      event.preventDefault();
      link.classList.add("clicked");
      link.parentElement.classList.add("drop-active");
      link.setAttribute("aria-expanded", "true");
      return;
    }

    // Links to a section of this page don't load a new one, so close the menu
    const isSamePage = link.href.split("#")[0] === location.href.split("#")[0];
    if (link.hash && isSamePage) link.closest(".navbar-menu").hidePopover();
  });
})();
