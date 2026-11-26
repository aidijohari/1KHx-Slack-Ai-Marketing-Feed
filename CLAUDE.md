# 1KHx Slack AI Marketing Feed

Posts one curated AI-in-marketing article to Slack #ai_daily_apac (C09DJNUFCN7) at 07:05, 09:05, 12:05 and 13:05 MYT on weekdays. Production runs on AWS Lambda; see `infra/README.md`.

## AWS Operations

Values for `~/.claude/instructions/aws-spec.md`. Agreed with Aidi 2026-11-26.

| Key | Value |
|---|---|
| `--profile` | `Claude` |
| `--region` | `ap-southeast-2` |
| `Client` | `1000heads` |
| `Project` | `1khx-marketing-feed` |
| `WorkBookId` | `60000` (internal tool, Cost of Business) |
| `Audience` | `Internal` |
| `Environment` | `Production` |

Shell gotcha: in zsh, `$A:log-group` or `$A:function` applies zsh history modifiers and silently mangles ARNs. Write `${A}` or use a quoted heredoc.

## Rules

- Never print or commit `.env`, the Slack token, the OpenAI key or the Google service-account JSON. Secrets live in SSM under `/1khx-marketing-feed/`.
- The local `.env` points `SLACK_CHANNEL_ID` at a test channel. Production uses C09DJNUFCN7 (Lambda env var).
- `DRY_RUN=1` runs everything except the Slack post and the Sheet append.
