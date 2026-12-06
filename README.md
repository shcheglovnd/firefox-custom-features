# Firefox Custom Features

`userChrome.js` customizes Firefox’s own interface and behavior, including toolbar buttons, navigation commands, and tab handling. On macOS, the AutoConfig loader runs it when a browser window opens. Each feature lives in its own file under `features/`.

- **Back to close** closes the current tab when there’s no Back history, including when using the macOS back swipe.
- **Return to the last used tab** selects the most recently used open tab when you close the active tab.
- **Save Bookmark to Storage** adds a toolbar button that saves the current page as a Raycast-compatible `.bm.html` file. The Save dialog starts at the storage root and lets you choose a folder and name.
