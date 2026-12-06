(() => {
  // Use Firefox's tab recency when choosing which tab to select after a close.
  Services.prefs.setBoolPref("browser.tabs.selectMRUOnClose", true);
  Services.prefs.setBoolPref("browser.tabs.selectOwnerOnClose", false);
})();
