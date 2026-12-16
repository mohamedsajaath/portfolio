# Inquiry Worker

Takes the "Start a project" form on sajaath.com and creates a task in ClickUp.
Until it is connected, the site opens the ClickUp form with the visitor's answers filled in.

## Set up

1. In ClickUp, open the list that receives the form's tasks and copy its link. The list ID is the long number at the end. Put it in `wrangler.toml` as `CLICKUP_LIST_ID`.
2. In ClickUp, go to Settings > Apps and generate a personal API token.
3. In this folder, run:

   ```sh
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put CLICKUP_TOKEN
   ```

   Paste the token when the last command asks for it. Never put it in a file in this repo.
4. Copy the `https://portfolio-inquiry.<account>.workers.dev` address that `deploy` prints into `data-endpoint` on `#iqForm` in the site's `index.html`.
5. Send a test inquiry and check the task in ClickUp.

## Changing the questions

Dropdown options are listed in both `worker.js` (with their ClickUp IDs) and `index.html`. Change both together.

If something fails, `npx wrangler tail` shows the ClickUp error.
