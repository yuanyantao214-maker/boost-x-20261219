# Boost make.fun's newest posts on X

Entry for the make.fun bounty
[boost-x-daily-20261218-2000](https://make.fun/bounty/boost-x-daily-20261218-2000).

![make.fun](https://make.fun/badge/boost-x-daily-20261218-2000.svg)
![rank](https://make.fun/badge/boost-x-daily-20261218-2000/yuanyantao214-maker/boost-x-20261219/rank.svg)
![reward](https://make.fun/badge/boost-x-daily-20261218-2000/yuanyantao214-maker/boost-x-20261219/reward.svg)

Four quote posts from @YYT525, each answering a different recent
@makefunai post, are listed in `POSTS.json`. `main.ts` validates the
list (one account, 1-4 posts, no house posts, no duplicates) and
copies it to the output directory.

Run it with:

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

MIT licensed; see `LICENSE`.
