# Avaar startup

Before running the project, always check whether C:\Users\ziamo\Documents\Avaar-main\Start-Avaar.cmd is already running. Its Python supervisor holds the first byte of runtime/launcher.lock while active. File existence alone is insufficient. Check the supervisor and recent service health in runtime/launcher.log and runtime/api.log. Reuse the active instance. If stopped, launch Start-Avaar.cmd from this folder and verify both services and browser access separately. Do not start duplicate servers.

## Default workflow for Avaar requests

Whenever the user asks to open or work on Avaar, follow the startup check above and make the site visible in the ChatGPT in-app browser unless the user requests otherwise.

- When startup is needed, open the project folder in Windows File Explorer and double-click Start-Avaar.cmd there. Leave the visible terminal running. A background shell previously reported healthy services while the desktop browser timed out.
- Verify the API on port 8000 and the studio on port 3000. Open or reuse a visible in-app tab at http://127.0.0.1:3000/ or the requested page. For video generation use http://127.0.0.1:3000/dashboard/create. Inspect the rendered page visually and leave the working tab open.
- If the browser times out despite healthy logs, check for active renders and identify the launcher. If safe, stop only the idle Avaar instance you started, confirm its lock is released, then relaunch through Explorer and verify visually again. Preserve user work and avoid duplicate servers.
- If Windows access is unavailable, report the blocker. Do not claim the site is open based on logs alone.
