# Sweet Affairs

Next.js cake storefront with editable cakes, occasions, galleries, pricing and a WhatsApp order builder.

## Run locally

Install with `npm ci`, then run `npm run dev`. For a production preview, run `npm run build` and `npm start`.

The admin is at `/admin`. This is a frontend demo. Any two non-empty values open its demo access gate. Data and uploaded pictures are stored in this browser's localStorage. Settings includes JSON export and import. There is no shared database, real authentication or payment processing.

## Browser checks

Install temporary test tools with `npm install --prefix .cache/qa playwright`. With Microsoft Edge installed, build and start the app on port 3001 using `npm start -- -p 3001`, then run `node tests/browser.cjs`. Tests use isolated browser storage.

Cake artwork shipped with the prototype is design inspiration. Replace it with your own cake photos through the admin.

Run `node tests/mobile-order.cjs` to check the deployed storefront in an isolated mobile browser. This creates a local demo cake, uploads a photo, checks cart persistence and pricing, and validates the order review and WhatsApp message without sending it. Set `TEST_URL` to test another deployment.
