# renovate

Runs [Renovate](https://docs.renovatebot.com/) hourly over every repository the
`adcodicem-renovate` GitHub App is installed on. Each repository opts in with a
`renovate.json` that extends [`AdCodicem/renovate-config`](https://github.com/AdCodicem/renovate-config);
a repository without one is left alone.

Public, so that its runs cost no Actions minutes (ADR 0003 of
`AdCodicem/infra`). Its logs are public too, and GitHub can neither hide nor
encrypt them: Renovate logs at `warn`, so a run writes only what went wrong,
never the list of the repositories it visits or of their branches, and the
workflow's `prune-logs` job deletes them after one day. The full log, at debug
level, is encrypted for the maintainer's [age](https://age-encryption.org) key
and kept seven days as the run's `renovate-log` artifact, so that the Monday
run of the private repositories can still be read at the end of the week:

```bash
gh run download <run id> --repo AdCodicem/renovate --name renovate-log
age --decrypt --identity <private key file> --output renovate.log renovate.log.age
```

It keeps no cache between runs: pull requests from forks of a public
repository can restore the default branch's caches, and Renovate's repository
cache holds what it extracted from the private repositories.

## Setup

1. Create the GitHub App (Settings, Developer settings, GitHub Apps): no
   webhook; repository permissions Contents, Pull requests, Issues, Workflows,
   Checks and Commit statuses read and write, Dependabot alerts and
   Administration read, Metadata read; installable on this account only.
   Generate a private key.
2. Install it on this repository and on every repository Renovate manages.
3. Create the `renovate` environment here, limited to `main`, with the variable
   `RENOVATE_APP_CLIENT_ID` and the secret `RENOVATE_APP_PRIVATE_KEY`.
4. Fill `config.js` (`gitAuthor` takes the App's bot user ID, from
   `https://api.github.com/users/adcodicem-renovate%5Bbot%5D`).
5. Create an age key pair, kept off every repository, and set its public key
   as the repository variable `RENOVATE_LOG_RECIPIENT`. It must be a classic
   key (`age1…`, not `age1pq1…`): the workflow installs Ubuntu's age (1.2.1 on
   `ubuntu-latest`), which cannot encrypt to a post-quantum key, the default of
   `age-keygen` from 1.4. With age 1.4 or later:
   `age-keygen -pq=false -o renovate-log.key` (age then warns at every
   decryption that the key is not post-quantum; the result is the same).
6. Set the repository's Actions settings that its visibility calls for: logs
   and artifacts kept seven days (the most the artifact needs; `prune-logs`
   shortens the public logs to one); approval required for workflows from every
   outside contributor's fork; secret scanning and push protection on.
7. Dispatch the workflow once and read its public log, then download and
   decrypt its artifact.

`ci.yml` validates `config.js` and `renovate.json` with the Renovate version
`renovate.yml` pins, and lints the workflows: Renovate merges an update of this
repository only once these checks pass.
