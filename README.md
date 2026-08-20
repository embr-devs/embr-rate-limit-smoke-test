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
2. Create one Embr project from the fork.
3. Create two temporary environments from `main`:
   - pressure environment;
   - control environment.
4. Wait until both deployments are running.
5. Verify:

   ```powershell
   Invoke-WebRequest "https://<pressure-host>/delay?ms=4000"
   Invoke-WebRequest "https://<control-host>/fast"
   ```

The environments must be distinct. Compatibility and regional aliases for one
environment share a YARP route ID and cannot prove route isolation.

Use the resulting hostnames with
[Stage Rate-Limit Smoke Test (No Fortio)](https://github.com/coreai-microsoft/embr/blob/main/docs/runbooks/shared-stamp-rate-limit-validation.md).

Delete both environments after the test.

## Local validation

```powershell
npm test
$env:PORT = 3000
npm start
```

The app has no runtime dependencies and does not require `npm install`.
