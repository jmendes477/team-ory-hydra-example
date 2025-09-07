# team-ory-hydra-example

A minimal example using ORY Hydra, a Go login/consent app, and a React frontend.

## Prerequisites

- [Docker](https://www.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)

## Project Structure

- `hydra-frontend/` — React frontend (served by Nginx)
- `login-consent/` — Go login/consent provider
- `docker-compose.yml` — Multi-service orchestration

## Usage

1. **Build and start all services:**
    ```sh
    docker-compose up --build
    ```

2. **Access the services:**
    - Hydra Public: [http://localhost:4444/](http://localhost:4444/)
    - Hydra Admin: [http://localhost:4445/](http://localhost:4445/)
    - Login/Consent App: [http://localhost:3000/](http://localhost:3000/)
    - Frontend: [http://localhost:3001/](http://localhost:3001/)

3. **Stopping services:**
    ```sh
    docker-compose down
    ```

## Notes

- The login/consent app and frontend are built from source on each `docker-compose up --build`.
- Hydra uses in-memory storage for demo purposes.
- Adjust environment variables as needed for production.

---