# Firefox Custom Features

`userChrome.js` customizes Firefox’s own interface and behavior, including toolbar buttons, navigation commands, and tab handling. On macOS, the AutoConfig loader runs it when a browser window opens. Each feature lives in its own file under `features/`.

- **Back to close** closes the current tab when there’s no Back history, including when using the macOS back swipe.
- **Return to the last used tab** selects the most recently used open tab when you close the active tab.
- **Save Bookmark to Storage** adds a toolbar button that saves the current page as a Raycast-compatible `.bm.html` file. The Save dialog starts at the storage root and lets you choose a folder and name.

## Install on macOS

1. In Firefox, open `about:profiles` and copy the **Root Directory** path for your profile. Quit Firefox with **⌘Q**.
2. From this repository’s folder in Terminal, replace the `profile` path below with the path you copied and run the commands.

   ```sh
   profile="/path/to/your/Firefox/profile"
   resources="/Applications/Firefox.app/Contents/Resources"

   cp autoconfig.js "$resources/defaults/pref/"
   cp firefox-userchrome.cfg "$resources/"
   mkdir -p "$profile/chrome"
   cp -R userChrome.js features "$profile/chrome/"
   ```

3. Reopen Firefox with that profile.

If macOS blocks the two app-bundle copies, copy those files to the same destinations in Finder. If a Firefox update removes them, restore both files. For script updates, repeat the two profile commands.
