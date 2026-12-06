(() => {
  const features = [
    "select-recent-tab-on-close.js",
    "back-to-close-tab.js",
    "save-bookmark-to-storage.js",
  ];
  const featureDirectory = Services.dirsvc.get("UChrm", Ci.nsIFile);
  featureDirectory.append("features");

  for (const feature of features) {
    try {
      const script = featureDirectory.clone();
      script.append(feature);
      Services.scriptloader.loadSubScriptWithOptions(
        Services.io.newFileURI(script).spec,
        { target: window, ignoreCache: true, allowUnsafeURL: true }
      );
    } catch (error) {
      console.error(`Could not load userChrome feature ${feature}`, error);
    }
  }
})();
