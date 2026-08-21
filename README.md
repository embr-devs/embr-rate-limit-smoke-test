# Embr Rate-Limit Smoke-Test App

Dependency-free Node.js app used by the Embr no-Fortio Stage rate-limit test.

## Endpoints

| Endpoint | Behavior |
|---|---|
| `GET /health` | Immediate HTTP 200 readiness response |
| `GET /fast` | Immediate HTTP 200 control response |
| `GET /delay?ms=4000` | Delayed HTTP 200 pressure response |

`ms` defaults to 100 and is bounded to 0-30,000.

## Deploy to Embr

1. Fork this repository to the GitHub account connected to your Embr stamp.
2. Select an authenticated Embr CLI profile for the target stamp.
3. Run the deployment/test wrapper from the Embr repository as documented in
   [Shared-Stamp Rate-Limit Smoke Test (No Fortio)](https://github.com/coreai-microsoft/embr/blob/main/docs/runbooks/shared-stamp-rate-limit-validation.md).

The wrapper creates one project when needed, deploys two temporary environments,
runs the test, and cleans up. The environments are distinct because aliases for
one environment share a YARP route ID and cannot prove isolation.

## Local validation

```powershell
npm test
$env:PORT = 3000
npm start
```

The app has no runtime dependencies and does not require `npm install`.
