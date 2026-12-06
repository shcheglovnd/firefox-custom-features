(() => {
  const backCommands = [
    document.getElementById("Browser:Back"),
    document.getElementById("Browser:BackOrBackDuplicate"),
  ];
  if (
    backCommands.includes(null) ||
    typeof window.BrowserCommands?.back !== "function"
  ) {
    return;
  }

  const { BrowserUtils } = ChromeUtils.importESModule(
    "resource://gre/modules/BrowserUtils.sys.mjs"
  );
  const originalBack = BrowserCommands.back;
  BrowserCommands.back = function backOrCloseTab(event) {
    if (gBrowser.webNavigation.canGoBack) {
      return originalBack.call(this, event);
    }

    if (
      document.documentElement.hasAttribute("cropped-mini-window") ||
      BrowserUtils.whereToOpenLink(event, false, true) !== "current"
    ) {
      return;
    }

    gBrowser.removeCurrentTab({ animate: true, closeWindowWithLastTab: false });
  };

  function enableBackCommands() {
    for (const command of backCommands) {
      command.removeAttribute("disabled");
    }
  }

  // Firefox normally disables these commands when the selected tab has no
  // Back history, including after navigation, tab switches, and a history purge.
  const observer = new MutationObserver(enableBackCommands);
  for (const command of backCommands) {
    observer.observe(command, { attributeFilter: ["disabled"] });
  }
  enableBackCommands();

  // macOS checks whether Back is available before it dispatches a swipe.
  if (window.gHistorySwipeAnimation) {
    gHistorySwipeAnimation.canGoBack = () => true;
  }
})();
