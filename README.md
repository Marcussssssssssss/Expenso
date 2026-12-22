# Expenso

[Open the live demo](https://marcussssssssssss.github.io/Expenso/) · [View the Docker check](https://github.com/Marcussssssssssss/Expenso/actions/workflows/check.yml)

Expenso tracks monthly spending in Malaysian ringgit. Add a purchase to see how much of the budget remains and which category changed. It starts with fictional expenses for the current and previous months. Please use sample data only.

![Expenso showing the monthly budget, spending by category and recent expenses](docs/overview.png)

## Try the demo

1. Open **Settings** and choose **Reset sample data** if you want a fresh demo. This replaces your changes in this browser.
2. Select **Add expense**. Enter **Lunch** and **12.50**, leave **Food & drinks** and today's date selected, and save.
3. The total rises from **RM 1,248.50** to **RM 1,261.00**. The RM 2,000 budget now has **RM 739.00** left.
4. Select **Food & drinks** in the chart legend to see the purchases behind that number. Search for **Lunch**. Refresh to check that the expense is still there.
5. Select the calendar icon or month name to open the picker. Tap the year to choose another year, then select a month. The outer arrows move one month at a time. **This month** jumps back to the current month.
6. Use the pencil or bin to edit or delete an expense.

## Run locally

Use Node.js 24. From the repository root, run the following command. The app has no npm dependencies or build step.

```sh
npm start
```

Open [Expenso on your computer](http://127.0.0.1:3000/). Press Ctrl+C in the terminal to stop it. Running `node server.mjs` works too.

## Run with Docker

With Docker running, execute both commands from the repository root.

```sh
docker build -t expenso .
docker run --rm -p 127.0.0.1:3000:8080 expenso
```

Open [the same local address](http://127.0.0.1:3000/). Press Ctrl+C to stop and remove the container. Stop the local Node process first if it is using port 3000.

The image contains the Node server and the files in `public/`. The server listens on port 8080 inside the container. The port mapping sends requests from port 3000 on the host to that server. If 3000 is busy, use `-p 127.0.0.1:3001:8080` and visit [port 3001](http://127.0.0.1:3001/).

The original Windows machine had no Docker CLI, and Windows denied access to host port 8080. The [GitHub Actions workflow](.github/workflows/check.yml) runs the tests, builds the image on Linux, starts a container and requests the page and its assets over HTTP. It then publishes the static files to GitHub Pages.

### What went wrong on the first run

The [first run](https://github.com/Marcussssssssssss/Expenso/actions/runs/51021645289) built the image and started the container, but the first HTTP request returned `Connection reset by peer`. Starting a container can finish before its server is ready. The check now retries that read-only request up to eight times with a one-second delay. In the [successful run](https://github.com/Marcussssssssssss/Expenso/actions/runs/51021889042), the first request reset again and the next one returned the Expenso page. The workflow also checked each asset before publishing.

## How it works

```text
GitHub Pages or the Node server
               |
      serves HTML, CSS and JS
               v
            Browser
   expense form and dashboard
               |
    validate and total in JS
               |
      read and write JSON
               v
       browser localStorage
```

- [index.html](public/index.html) contains the page, forms and expense row template. [styles.css](public/styles.css) controls the responsive layout.
- [app.js](public/app.js) handles form submissions, saves changes and redraws the page. [expenses.js](public/expenses.js) parses amounts and groups expenses by month and category.
- Expenso stores amounts as whole sen. For example, RM 12.50 becomes 1250. It calculates the totals from the saved expenses, so editing one entry also updates its category and remaining budget.
- The [Node server](server.mjs) serves static files. Purchases stay in the browser. Each browser and site address has its own copy, so the live demo and local app have separate data.

## Tests and limitations

```sh
npm test
```

The [tests](tests/expenses.test.js) use Node's built-in test runner. They cover exact amounts, invalid input, date boundaries, the demo purchase, sorting and empty months.

The category breakdown is the extra feature. It lets someone click through to the purchases behind a total without adding a chart library.

This prototype uses one budget for every month and a fixed category list. Clearing browser data removes changes. For a backup, the next step would be a JSON export and a validated import. Cross-device access would require accounts and an API with per-user storage.

## Tools and credits

OpenAI Codex assisted with the design, implementation, Docker setup, automated testing, deployment and documentation. The wallet illustration came from OpenAI's built-in image generator. Chrome and Playwright were used to check the demo at desktop and mobile sizes.

The project uses [Inter](https://github.com/rsms/inter) from [Fontsource](https://www.npmjs.com/package/@fontsource-variable/inter) under the [SIL Open Font License](public/Inter-LICENSE.txt). References included the [Dockerfile guide](https://docs.docker.com/build/concepts/dockerfile/), [Docker port publishing](https://docs.docker.com/engine/containers/run/), the [Node image](https://github.com/nodejs/docker-node) and [GitHub Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

The workflow uses the [curl retry options](https://curl.se/docs/manpage.html#--retry-all-errors) and the official GitHub Pages actions for [upload](https://github.com/actions/upload-pages-artifact) and [deployment](https://github.com/actions/deploy-pages).

<details>
<summary>Wallet illustration prompt</summary>

A premium tiny 3D illustration of tracking an expense. A plump soft purple periwinkle bifold wallet seen in three-quarter view, with a rounded violet tab and a small gold snap. A single white paper receipt showing just a few lavender strokes and a jagged edge is tucked into the top at a jaunty angle next to a mint green card. Two bright yellow-gold coins float playfully, one on each side of the wallet at different heights. A few tiny four-point sparkles. Friendly soft clay-like materials, precise smooth bevels, understated stitching on the wallet, delicate ambient occlusion, luminous diffuse studio light from top left. Clean modern polished financial app illustration, expressive and simple enough to read at small size. Landscape composition, centered, compact, with the wallet the clear hero, all objects fully visible and tightly framed, isolated on true transparent background. No text, no letters, no numbers, no currency signs, no logos, no floor, no backdrop.

</details>
