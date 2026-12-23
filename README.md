# Expenso

Track expenses in Malaysian ringgit (RM), see spending by category, and check how much of your monthly budget remains.

[Live demo](https://marcussssssssssss.github.io/Expenso/) · [Docker check](https://github.com/Marcussssssssssss/Expenso/actions/workflows/check.yml)

![Expenso dashboard showing the monthly budget, spending by category and recent expenses](docs/overview.png)

Use sample data only. Expenses are saved in your browser and are lost if you clear site data.

## Run locally

From the project folder, start Expenso with either Node.js or Docker.

### Node.js 24

```sh
npm start
```

### Docker

```sh
docker build -t expenso .
docker run --rm -p 127.0.0.1:3000:8080 expenso
```

For either option, open [http://127.0.0.1:3000](http://127.0.0.1:3000/). Press `Ctrl+C` in the terminal to stop the server.

## Tests

With Node.js 24 installed, run `npm test` from the project folder.
