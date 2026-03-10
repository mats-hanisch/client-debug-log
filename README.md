# client-debug-log

Server-side logging package for the `client-debug-log` ecosystem.

It is intended to be used together with [client-debug-log-client](https://github.com/mats-hanisch/client-debug-log-client) ([npm](https://www.npmjs.com/package/client-debug-log-client)), which acts as the client-side wrapper for sending logs to this server.

## Installation

```bash
npm install client-debug-log
```

## Basic Usage

```ts
import { LoggingServer, ConsoleChannel, WebChannel } from 'client-debug-log';

const server = new LoggingServer({
  port: 3000,
  channels: [
    new ConsoleChannel(),
    new WebChannel(),
  ],
});

const session = server.run();
await session.ready();
```

`run()` starts the server and all configured channels.

`ready()` resolves once the configured channels are ready:

- immediately for `ConsoleChannel`
- after the first browser client connects for `WebChannel`

## Channels

### `ConsoleChannel`

Writes incoming logs to the Node.js console.

Example output:

```txt
[2026-03-10T20:00:00.000Z] [info] User opened settings
```

### `WebChannel`

Opens a browser window and shows incoming logs in a live web UI.

The web view includes:

- real-time log updates
- level-based filtering
- automatic scrolling while following new logs

## Typical Setup

A common setup is:

- `client-debug-log-client` inside the client application
- `client-debug-log` inside a local Node.js process
- one or more channels depending on how you want to inspect logs

## Development

```bash
npm run typecheck
npm run build
```

## License

This project is licensed under the **MIT License**.
