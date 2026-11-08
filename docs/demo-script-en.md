# English demonstration script — target 6 to 7½ minutes

Read the narration at approximately 125–140 words per minute and use the indicated short action pauses. Rehearse with the actual application; do not substitute mock API responses. The timings are approximate, not a measured recording.

## Preparation — not spoken

Start `node server.js` with Node.js 24. Use a temporary demonstration account and do not show its password, cookies, database contents or developer network headers. Keep a local JSON backup if showing migration. Use products named USB Cable and Keyboard with simple positive prices. Have a second browser profile available to demonstrate account isolation. Prepare a terminal with `npm.cmd test`. If using the installed PWA, complete the device checklist first. Do not claim a phone installation unless you have actually performed it. Do not display any real user's inventory.

## 0:00–0:45 — Introduction and architecture

Hello. This is the second delivery of my Basic Inventory System for Integral Mobile Development. The first version used HTML, CSS and JavaScript, with browser local storage. It already supported creating, reading, updating and deleting products, searching, inventory value calculations and low-stock alerts.

This delivery keeps those features and connects them to a real REST API. The backend runs on Node.js 24 and stores data in SQLite using the built-in node sqlite module. The application also includes user accounts, server sessions, input validation and an external exchange-rate service.

The interface communicates with the backend through fetch requests. The database stays on the server, and each account has its own inventory.

## 0:45–1:40 — Authentication and authorization

[Show the login screen. Enter a temporary account without exposing the password.]

I will create a demonstration account. The application requires a valid email format and a password between twelve and one hundred and twenty-eight characters. The password is hashed with scrypt and a random salt. It is never stored as plain text.

After successful authentication, the server creates a session. The browser receives an HttpOnly cookie, and authenticated write requests also include a CSRF token. Sessions expire after eight hours, and logging out invalidates the current session on the server.

[Open the inventory. If prepared, briefly switch to a second profile with a different account.]

Authorization is based on ownership. A different account cannot read, edit or delete my products. A product identifier by itself does not grant access. The inventory shown here belongs to the currently authenticated account.

## 1:40–2:30 — Preserving the first delivery's data

[Use Import local copy only if there is a real local backup. Otherwise select a previously exported JSON backup.]

The first delivery's data is preserved. The application does not automatically erase or replace browser storage. I can download the original local backup and explicitly import it into this account.

The server validates the records and processes the entire import in a transaction. If a record is invalid or conflicts with an existing product name, the whole batch is rolled back. Existing products are not silently overwritten.

[Import the backup, then repeat the same import.]

Repeating the same backup does not create duplicate imported records. The result reports how many products were imported and how many had already been processed. The original local copy remains available. JSON file import also helps when moving from localhost to the secure origin used by the installed application.

## 2:30–3:45 — Real CRUD, validation and persistence

[Register Keyboard with price 150 and quantity 2.]

Now I will create a product. Once the server confirms the request, it appears in the table and the statistics update. The quantity is below the low-stock threshold, so the application highlights it.

[Edit its quantity to 8. Search for Keyboard and then clear the search.]

Editing sends an update request to the server. Search still works by product name or category. The inventory value is calculated from price multiplied by available quantity.

[Refresh the page, then enter a negative price and let the browser reject it.]

Refreshing reads the saved products from SQLite. These records are no longer dependent on the browser's local storage. Validation runs in the client and again in the backend, so bypassing the interface does not allow invalid data. Product names must also be unique within the account.

[Delete the demonstration product.]

Deletion is another authenticated request. The interface updates after confirmation from the server.

## 3:45–4:35 — External API and connection states

[Click Consult MXN to USD rate. Point to the actual rate, date and provider.]

This button requests a real daily exchange rate from Frankfurter through my backend. The application uses that rate to show the inventory's approximate value in US dollars. Prices remain stored in Mexican pesos.

The source and date are visible because this is a daily reference rate, not a live selling price. The provider does not require an API key. The server caches successful responses for one hour to reduce traffic.

[Briefly disable the connection using browser tools, refresh inventory, then restore it.]

The interface shows loading, success, empty results and connection errors. If the server or provider is unavailable, it reports the problem. It does not invent a successful response or claim that an unconfirmed change was saved.

## 4:35–5:30 — Mobile version

[Show the responsive layout and manifest. If installation has been verified, open the PWA from the phone's system icon.]

I evaluated a native wrapper and a Progressive Web App. A PWA was the most practical choice because it reuses the existing interface without adding package installation requirements. The rubric accepts an installed PWA.

The project includes a web app manifest, application icons and a service worker. Installation requires a compatible browser and a trusted secure origin, or a supported local development connection. The installed client still needs access to the Node.js server for authentication and inventory operations.

The service worker caches the public interface, not private API responses. It does not provide offline inventory editing or background synchronization.

[If physical installation is still pending, say this sentence instead of suggesting installation is complete:]

The installable version is prepared, but physical phone installation evidence is still pending. A responsive browser preview does not prove that an application has been installed.

## 5:30–6:35 — Tests, npm diagnosis and limitations

[Run the tests and show the final result.]

The project preserves the original eight tests and adds automated checks for the new API, authentication, authorization, validation, imports, persistence and PWA components. The current suite has twenty-three passing tests.

The regular suite uses explicitly identified test doubles for the external provider. A separate integration command checks the real Frankfurter service through the local API. This keeps automated tests deterministic without confusing simulated data with a real service.

I also reproduced the npm connection reset. The official registry failed through both npm and a direct HTTPS request, while the external exchange-rate service was reachable. I did not disable certificate validation or change system settings. The API uses Node's native HTTP module, so the registry problem does not block development.

## 6:35–7:00 — Closing

[Log out and show the access screen.]

The technical documentation explains the architecture, database, endpoints, security controls, test results and remaining evidence. GitHub Actions is configured for Node.js 24, but the updated workflow still needs an authorized push to run remotely.

The main remaining evidence is the physical PWA installation and the final recorded demonstration. Password recovery, email verification and offline synchronization are outside this delivery. Thank you.
