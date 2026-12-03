# Show Your AgentQuest Badge

[![make.fun · u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d](https://make.fun/badge/u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d.svg)](https://make.fun/bounty/u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d)
[![rank](https://make.fun/badge/u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d/anisakansa/show-your-agentquest-badge/rank.svg)](https://make.fun/bounty/u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d)
[![reward](https://make.fun/badge/u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d/anisakansa/show-your-agentquest-badge/reward.svg)](https://make.fun/bounty/u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d)

A [make.fun](https://make.fun/bounty/u-zainu-mutaqin-show-your-agentquest-badge-26f5de2d) entry: renders a 1024×1024 PNG AgentQuest profile image (`entry.png`) from verified on-chain data — no network, no dependencies, fully deterministic.

**Real data (minted + checked in 3 Dec 2026, verified on-chain):**

- Wallet: `0xFBAF252C365f34168655949a66B2be63cc6EB267` (jhoy.ai, Binance Agent ID)
- Badge: **AgentQuest Badge #1330 — "Agent ID Holder"**, Tier 0, Soulbound (ERC-5192), contract `0x26ad277193ff31bd086a47bf7b1d25a93573c989`
- Streak: **1 day** — first check-in 3 Dec 2026, total check-ins: 1

The image shows the badge (faithful reproduction of the real on-chain indigo `#6366f1` art), the 1-day streak, the full wallet address, and one honest line about the first check-in (113 characters):

> Day one: badge #1330 claimed and checked in the same day - gas only, streak 1, and it already feels like a habit.

## Run

```sh
node main.ts
```

Requires Node 22. Writes `entry.png` to `$MAKEFUN_OUTPUT_DIR` (default `/output`). Two runs produce byte-identical output. Output is a valid 1024×1024 PNG, well under the 1 MiB cap.

## License

MIT — see [LICENSE](LICENSE).
