# Lambda deployment

Production moved here from the DigitalOcean droplet (170.64.159.17) on 2026-11-26, after the droplet went offline and its owner's DO account was no longer reachable.

Account 471172661120, region ap-southeast-2, profile `Claude`. All resources carry the six tags in `CLAUDE.md`.

| Resource | Name |
|---|---|
| Lambda (Node 22, arm64, 1024 MB, 600 s timeout, async retries 0) | `1khx-marketing-feed`, handler `src/lambda.handler` |
| EventBridge Scheduler group / schedule | `1khx-marketing-feed` / `weekday-slots`, `cron(5 7,9,12,13 ? * MON-FRI *)` in `Asia/Kuala_Lumpur`, retries 0 |
| IAM role (Lambda) + policy | `1khx-marketing-feed-lambda` + `1000heads_1khxmarketingfeed_production_lambda` (logs, SSM read) |
| IAM role (Scheduler) + policy | `1khx-marketing-feed-scheduler` + `1000heads_1khxmarketingfeed_production_scheduler` (invoke) |
| SSM SecureStrings (aws/ssm key) | `/1khx-marketing-feed/OPENAI_API_KEY`, `SLACK_BOT_TOKEN`, `GOOGLE_SERVICE_ACCOUNT_JSON` |
| Log group (30-day retention) | `/aws/lambda/1khx-marketing-feed` |

Lambda env vars: `SSM_PREFIX`, `SLACK_CHANNEL_ID`, `SLACK_ERROR_USER_IDS`, `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SHEETS_WORKSHEET_NAME=Archive`, `DRY_RUN`. `update-function-configuration --environment` replaces the whole set, so pass every variable.

A run takes about 160 s and 310 MB, well inside the Lambda free tier.

## Duplicate guard

Before fetching and again right before posting, `slotAlreadyPosted()` reads the channel history since the current slot began (07:00, 09:00, 12:00 or 13:00 MYT) and skips the run if this bot already has a top-level post there. The schedule runs 5 minutes after the old droplet's slots so a revived droplet's post is seen first. The Google Sheet still dedupes by article URL.

## Deploy code changes

```bash
./infra/deploy.sh
```

`./infra/deploy.sh --zip-only` writes `infra/function.zip` without uploading.

## Pause or stop

```bash
aws scheduler update-schedule --profile Claude --region ap-southeast-2 --group-name 1khx-marketing-feed --name weekday-slots --state DISABLED --schedule-expression "cron(5 7,9,12,13 ? * MON-FRI *)" --schedule-expression-timezone Asia/Kuala_Lumpur --flexible-time-window Mode=OFF --target '{"Arn":"arn:aws:lambda:ap-southeast-2:471172661120:function:1khx-marketing-feed","RoleArn":"arn:aws:iam::471172661120:role/1khx-marketing-feed-scheduler","RetryPolicy":{"MaximumRetryAttempts":0}}'
```

## Logs

```bash
aws logs tail /aws/lambda/1khx-marketing-feed --profile Claude --region ap-southeast-2 --since 1h
```
