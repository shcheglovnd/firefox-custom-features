(() => {
  const { CustomizableUI } = ChromeUtils.importESModule(
    "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs"
  );
  const widgetId = "save-storage-bookmark-button";
  const storageRoot = "/Volumes/mounted/storage";
  const label = "Save Bookmark to Storage";
  const extension = ".bm.html";

  function bookmarkFilename(title) {
    const name = title
      .replace(/[\\/:]/g, "-")
      .replace(/[<>"|?*]/g, "")
      .replace(/\s+/g, " ")
      .replace(/^[. ]+|[. ]+$/g, "");
    // Leave room for the extension even when the title contains multibyte text.
    const { read } = new TextEncoder().encodeInto(name, new Uint8Array(240));
    const basename = name.slice(0, read).replace(/[. ]+$/g, "");
    return `${basename || "Bookmark"}${extension}`;
  }

  function bookmarkHTML(title, url) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    const escape = text => text.replace(/[&<>"']/g, character => entities[character]);
    const escapedTitle = escape(title);
    const escapedURL = escape(url);
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapedTitle}</title>
    <meta name="bookmark-title" content="${escapedTitle}">
    <meta name="bookmark-url" content="${escapedURL}">
    <meta http-equiv="refresh" content="0; url=${escapedURL}">
</head>
<body>
    <p>Redirecting to <a href="${escapedURL}">${escapedTitle}</a>...</p>
</body>
</html>
`;
  }

  async function saveBookmark(browserWindow) {
    const { selectedBrowser } = browserWindow.gBrowser;
    const uri = selectedBrowser.currentURI;
    if (!uri.schemeIs("https") && !uri.schemeIs("http")) {
      throw new Error("Select an HTTP or HTTPS page to save a bookmark.");
    }

    const title = selectedBrowser.contentTitle?.trim() || uri.host;
    const suggestedFilename = bookmarkFilename(title);
    const { IOUtils, PathUtils } = browserWindow;
    if (!(await IOUtils.exists(PathUtils.join(storageRoot, ".obsidian")))) {
      throw new Error(`The storage vault is unavailable. Mount it at ${storageRoot} and try again.`);
    }

    const root = Cc["@mozilla.org/file/local;1"].createInstance(Ci.nsIFile);
    root.initWithPath(storageRoot);
    const picker = Cc["@mozilla.org/filepicker;1"].createInstance(Ci.nsIFilePicker);
    picker.init(browserWindow.browsingContext, label, Ci.nsIFilePicker.modeSave);
    picker.displayDirectory = root;
    picker.defaultString = suggestedFilename;

    const result = await new Promise(resolve => picker.open(resolve));
    if (result === Ci.nsIFilePicker.returnCancel || !picker.file) {
      return;
    }

    const pickedFile = picker.file;
    const pickedName = pickedFile.leafName;
    const name = pickedName.replace(/(?:\.bm(?:\.html)?|\.html)$/i, "").trim();
    if (!name) {
      throw new Error("Enter a name for the bookmark.");
    }
    const filename = bookmarkFilename(name);
    const bookmarkTitle =
      pickedName.normalize() === suggestedFilename.normalize() ? title : name;
    const folder = pickedFile.parent.path;
    const path = PathUtils.join(folder, filename);
    // A native Replace confirmation applies only to the exact name it showed.
    const replace =
      result === Ci.nsIFilePicker.returnReplace && pickedName === filename;
    const tmpPath = PathUtils.join(folder, `.bookmark-${browserWindow.crypto.randomUUID()}.tmp`);
    try {
      await IOUtils.writeUTF8(path, bookmarkHTML(bookmarkTitle, uri.spec), {
        mode: replace ? "overwrite" : "create",
        tmpPath,
      });
    } catch (error) {
      if (error.name === "NoModificationAllowedError") {
        throw new Error(
          `A bookmark named ${filename} already exists. Choose another name or include the full .bm.html extension to replace it.`
        );
      }
      throw error;
    } finally {
      await IOUtils.remove(tmpPath, { ignoreAbsent: true }).catch(Cu.reportError);
    }
  }

  if (CustomizableUI.getWidget(widgetId)?.provider !== CustomizableUI.PROVIDER_API) {
    CustomizableUI.createWidget({
      id: widgetId,
      defaultArea: CustomizableUI.AREA_NAVBAR,
      label,
      tooltiptext: label,
      onCreated(button) {
        button.style.listStyleImage = 'url("chrome://browser/skin/bookmark-star-on-tray.svg")';
      },
    });
  }

  // The widget is shared across windows, but each window owns its save dialog.
  window.addEventListener("command", async event => {
    const button = event.target;
    if (button.id !== widgetId || button.ownerDocument !== document) {
      return;
    }
    button.disabled = true;
    try {
      await saveBookmark(window);
    } catch (error) {
      Services.prompt.alert(window, label, error.message);
    } finally {
      button.disabled = false;
    }
  });
})();
