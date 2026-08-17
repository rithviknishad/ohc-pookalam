# Deploy the site

This guide tells you how to deploy the Onam Pookalam Vote site with Docker.

## Before you start

You must have these items:

- Docker Engine 24 or a later version.
- The Docker Compose plugin.
- 1 GB of free disk space for the build.
- A server port for the site. The default port is 3000.

## Deploy with Docker Compose

This is the easiest method. Do these steps:

1. Go to the project directory.
2. Build the image and start the container:

   ```bash
   docker compose up -d --build
   ```

3. Wait 15 seconds.
4. Make sure that the container is healthy:

   ```bash
   docker compose ps
   ```

   The status column must show `Up ... (healthy)`.

5. Open `http://localhost:3000` in a browser.

To read the logs, use this command:

```bash
docker compose logs -f
```

To stop the site, use this command:

```bash
docker compose down
```

**CAUTION: Do not add the `-v` option to `docker compose down`. The `-v` option
deletes the data volume and all of the votes.**

## Deploy with plain Docker commands

Use this method if you do not want Compose.

1. Build the image:

   ```bash
   docker build -t ohc-pookalam:latest .
   ```

2. Make the data volume:

   ```bash
   docker volume create pookalam-data
   ```

3. Start the container:

   ```bash
   docker run -d \
     --name ohc-pookalam \
     --restart unless-stopped \
     -p 3000:3000 \
     -v pookalam-data:/data \
     -e POOKALAM_DB_PATH=/data/pookalam.db \
     ohc-pookalam:latest
   ```

## Configuration

Set these variables with the `-e` option or in the `environment` block of
`compose.yaml`.

| Variable | Default | Function |
| --- | --- | --- |
| `POOKALAM_DB_PATH` | `/data/pookalam.db` | The path of the SQLite file in the container. |
| `GITHUB_TOKEN` | empty | Optional. A token increases the GitHub API rate limit from 60 to 5000 requests each hour. |
| `PORT` | `3000` | The port of the server in the container. |

To use a token with Compose, put the token in a `.env` file:

```bash
echo "GITHUB_TOKEN=ghp_your_token_here" > .env
docker compose up -d
```

## Data persistence

The site keeps all voters and all votes in one SQLite file. The file is at
`/data/pookalam.db` in the container.

The container writes 3 files in the `/data` directory:

| File | Function |
| --- | --- |
| `pookalam.db` | The main database file. |
| `pookalam.db-wal` | The write-ahead log. |
| `pookalam.db-shm` | The shared memory index. |

**CAUTION: The `/data` directory must be on a volume. If you do not attach a
volume, Docker deletes all of the votes when you remove the container.**

### Option 1: A named volume

The `compose.yaml` file uses the named volume `pookalam-data`. Docker keeps the
volume after a container restart, a container removal, and an image update.

To find the volume on the host, use this command:

```bash
docker volume inspect pookalam-data
```

### Option 2: A bind mount

Use a bind mount if you want the data in a known host directory. Do these steps:

1. Make the directory and set the owner. The container runs as user 1001:

   ```bash
   sudo mkdir -p /srv/pookalam
   sudo chown -R 1001:1001 /srv/pookalam
   ```

2. Start the container with the bind mount:

   ```bash
   docker run -d --name ohc-pookalam -p 3000:3000 \
     -v /srv/pookalam:/data \
     ohc-pookalam:latest
   ```

## Make a backup

Do these steps to make a backup of the votes:

1. Copy the 3 database files out of the container:

   ```bash
   docker cp ohc-pookalam:/data ./pookalam-backup
   ```

2. Keep the `-wal` file and the `-shm` file with the `.db` file. The `.db` file
   alone can miss the most recent votes.

To make a safe backup while the site runs, use the SQLite backup command:

```bash
docker exec ohc-pookalam node -e "
const D = require('/app/node_modules/better-sqlite3');
new D('/data/pookalam.db').backup('/data/backup.db').then(() => console.log('done'));
"
docker cp ohc-pookalam:/data/backup.db ./pookalam-backup.db
```

## Restore a backup

1. Stop the container:

   ```bash
   docker compose down
   ```

2. Copy the backup file into the volume.
3. Start the container:

   ```bash
   docker compose up -d
   ```

## Update the site

Do these steps to install new code and keep the votes:

1. Get the new code.
2. Build the image again and start the container again:

   ```bash
   docker compose up -d --build
   ```

The volume is not part of the image. The votes stay after the update.

## Use a reverse proxy

Use a reverse proxy for a public deployment. The proxy must do these tasks:

- Serve the site with HTTPS. The session cookie has the `secure` attribute in
  production. The cookie does not work on a plain HTTP connection.
- Send the `X-Forwarded-For` header and the `X-Forwarded-Proto` header.

This is an example for Caddy:

```
vote.example.com {
    reverse_proxy localhost:3000
}
```

This is an example for Nginx:

```nginx
server {
    listen 443 ssl;
    server_name vote.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Limits

- **Use one instance only.** SQLite is a single file. Two containers must not
  write to the same file. Do not increase the number of replicas.
- **The vote is trust-based.** The site makes sure that the GitHub username is
  a real username. The site does not make sure that the voter is the owner of
  the account.
- The site is for a small, one-time vote. It has no rate limit and no admin
  page.

## Find and correct problems

| Problem | Cause | Correction |
| --- | --- | --- |
| The container stops immediately. | The `/data` directory is read-only, or the owner is wrong. | Set the owner of the host directory to 1001:1001. |
| The votes are lost after an update. | No volume is attached to `/data`. | Attach a volume. Read the "Data persistence" chapter. |
| The sign-in shows a rate limit error. | The GitHub API limit is 60 requests each hour. | Set the `GITHUB_TOKEN` variable. |
| The sign-in does not keep the session. | The site runs on HTTP in production. | Serve the site with HTTPS. |
| The health check fails. | The server is not ready. | Read the logs with `docker compose logs`. |
