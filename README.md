# Health Check App (Jenkins + Docker practice, Level 1)

Chhota Next.js app: ek page aur ek `/api/health` endpoint. Maqsad app nahi, **CI/CD pipeline** samajhna hai.

```
git push -> GitHub -> Jenkins -> Test -> Docker build -> Smoke test -> Deploy (container)
```

## Files

| File | Kaam |
|---|---|
| `app/page.js` | Home page (status + build version dikhata hai) |
| `app/api/health/route.js` | `GET /api/health` -> `{"status":"ok",...}` |
| `lib/health.mjs` | Health data ek jagah |
| `test/health.test.mjs` | 4 chhote tests (Node ka built-in test runner) |
| `Dockerfile` | Multi-stage: deps -> test -> build -> final image |
| `Jenkinsfile` | Pipeline: Checkout, Test, Build, Smoke Test, (Push), Deploy |

## Step 1: Local pe chalao (Jenkins se pehle)

```bash
npm install          # package-lock.json banega, ise commit kar dena
npm test             # 4 tests pass hone chahiye
npm run dev          # http://localhost:3000
```

## Step 2: Docker se chalao

```bash
docker build --target test -t hc-test .          # sirf tests
docker build --build-arg APP_VERSION=1 -t healthcheck-app:1 .
docker run -d --name healthcheck-app -p 3000:3000 healthcheck-app:1
curl http://localhost:3000/api/health
```

## Step 3: GitHub pe daalo

```bash
git init && git add . && git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/<username>/health-check-app.git
git push -u origin main
```

## Step 4: Jenkins setup

1. Jenkins machine pe Docker install ho aur `jenkins` user docker group mein ho:
   ```bash
   sudo usermod -aG docker jenkins && sudo systemctl restart jenkins
   ```
2. Plugins: **Git, Pipeline, Docker Pipeline, GitHub Integration**.
3. New Item -> **Pipeline** -> "Pipeline script from SCM" -> Git -> apna repo URL -> branch `main` -> Script Path `Jenkinsfile`.
4. **Build Now** dabao. Sab stages green hone chahiye, phir `http://localhost:3000` kholo.
   Page pe "Build version" Jenkins ka build number dikhayega.

## Step 5: Auto-trigger (webhook)

GitHub repo -> Settings -> Webhooks -> Add webhook:
- Payload URL: `http://<JENKINS_URL>:8080/github-webhook/`
- Event: Just the push event

Jenkins job mein "GitHub hook trigger for GITScm polling" tick karo.
Local Jenkins ho to `ngrok http 8080` se URL expose kar sakte ho.

## Step 6: Khud test karo (asli seekhna yahin hai)

1. `lib/health.mjs` mein `status: 'ok'` ko `'broken'` kar do, push karo. **Test stage fail** hona chahiye aur deploy nahi hona chahiye.
2. Fix karke push karo. Pipeline green, aur page pe naya build number dikhe.
3. `app/page.js` ka text badlo, push karo. Bina haath lagaye naya version live ho jana chahiye.
4. Purana image se rollback karo: `docker rm -f healthcheck-app && docker run -d --name healthcheck-app -p 3000:3000 healthcheck-app:<purana_build_number>`

## Optional: Docker Hub push

Jenkins -> Credentials mein `dockerhub-creds` (username + password/token) banao.
Job ko "Build with Parameters" se chalao: `PUSH_IMAGE` tick, `DOCKERHUB_USER` bharo.

## Common errors

| Error | Wajah / fix |
|---|---|
| `permission denied ... docker.sock` | `jenkins` user docker group mein nahi hai (Step 4.1), Jenkins restart karo |
| `docker: command not found` | Jenkins machine/container mein Docker CLI install nahi hai |
| Port 3000 already in use | Purana container ya koi aur app; `docker ps` se check karo |
| Webhook trigger nahi ho raha | Jenkins public URL se reachable nahi hai (ngrok use karo) |

## Next level

Level 2 pe ye app todo list + PostgreSQL (`docker-compose`) ke saath badhaenge, aur Jenkins mein real lint/test stages lagenge.
