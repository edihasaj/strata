# Set up Strata — instructions for your AI agent

You are an AI agent. The user has asked you to set up Strata for them. Do the setup yourself, step by step, instead of explaining it back. Ask only for information only the user has (their service names and URLs, and which port they want). Never ask for passwords or tokens in chat, and never commit secrets.

Strata is a YAML-driven homelab dashboard: one `config/config.yml`, no database. It runs with `network_mode: host` so server-side health probes can reach services published on the host.

## Decide which path

| Situation | Path |
|---|---|
| User wants the dashboard running on a host they control (recommended) | Docker Compose |
| User wants to edit code / run it while developing | Local dev with pnpm |
| User already has a Homer `config.yml` | Docker Compose, then migrate the config (see below) |

Default to Docker Compose unless the user says they are developing Strata itself.

## Docker Compose setup

1. Clone and enter the repo:

   ```bash
   git clone https://github.com/edihasaj/strata.git
   cd strata
   ```

2. Create the config from the example and edit it. Only each item's `name` + `url` are required:

   ```bash
   cp config/config.example.yml config/config.yml
   ```

   Open `config/config.yml` and replace the example groups/items with the user's real services. Keep this shape:

   ```yaml
   title: Homelab
   subtitle: self-hosted
   logo: /logo.png

   theme:
     accent: '#6ee7ff'
     accent2: '#a78bfa'
     default: auto            # auto | dark | light

   health:
     interval: 15000          # ms between client refreshes (min 5000)
     timeout: 4000            # ms per server-side probe

   groups:
     - name: Media
       icon: '🎬'
       items:
         - name: Jellyfin
           subtitle: Streaming
           url: http://localhost:8096
           icon: /icons/jellyfin.svg   # image path OR an emoji
           tags: [media, video]        # searchable
           preview: true               # show the live-preview button
           # health: http://localhost:8096/health   # optional probe override; false = don't probe
   ```

   Notes:
   - `services:` is accepted as an alias for `groups:`, so a Homer config drops in with minimal edits (drop top-level Homer-only keys you don't need).
   - Set `health: false` for a service the host cannot reach, or a probe override URL when the root does not answer usefully.
   - If probing Tailscale MagicDNS names (`*.ts.net`) shows `dns` failures, set `dns: [100.100.100.100]` on the service — see [README](README.md#how-live-status-works).
   - Do not put credentials in the config: it is served to the browser. Private Cloudflare-protected checks use the `STRATA_CF_ACCESS_*` environment variables instead (see README).

3. Start it. Choose a port first if the user specified one (the compose default is `8082` when `PORT` is unset; the README quick start uses `8080`):

   ```bash
   PORT=8080 docker compose up -d --build
   ```

4. Open `http://<host>:8080` (or the chosen port). Tell the user the URL.

Editing `config/config.yml` and refreshing the page applies changes — no rebuild needed, the file is mounted into the container.

## Local dev (only if the user is developing Strata)

```bash
pnpm install
pnpm dev        # http://localhost:5173
```

## Verify

1. Confirm the container is up:

   ```bash
   docker compose ps
   curl -fsS http://localhost:8080/
   ```

2. Confirm health probing works:

   ```bash
   curl -fsS http://localhost:8080/api/health
   ```

   Expect a JSON map of `{ url: { status, latency, code, reason } }`. Any response below `500` counts as up; a `5xx` or no answer counts as down, with a `reason` (`http`, `dns`, `refused`, `timeout`, `tls`, or `network`).

3. Open the dashboard in a browser and confirm the user's services appear and their status dots update.

If `docker compose` fails, report the exact error output to the user instead of guessing a fix.

## Read next

- [README](README.md) — full feature list and configuration reference.
- [`config/config.example.yml`](config/config.example.yml) — fully annotated config reference.
- [README — How live status works](README.md#how-live-status-works) — probing rules, including the Tailscale DNS note.
