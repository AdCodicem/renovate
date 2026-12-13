# renovate

Runs [Renovate](https://docs.renovatebot.com/) hourly over every repository the
`adcodicem-renovate` GitHub App is installed on. Each repository opts in with a
`renovate.json` that extends [`AdCodicem/renovate-config`](https://github.com/AdCodicem/renovate-config);
a repository without one is left alone.

Public, so that its runs cost no Actions minutes (ADR 0003 of
`AdCodicem/infra`). Its logs are public too, and GitHub can neither hide nor
encrypt them: Renovate logs at `warn`, so a run writes only what went wrong,
never the list of the repositories it visits or of their branches, and the logs
are kept one day. The full log, at debug level, is encrypted for the
maintainer's [age](https://age-encryption.org) key and kept one day as the
run's `renovate-log` artifact:

```bash
gh run download <run id> --repo AdCodicem/renovate --name renovate-log
age --decrypt --identity <private key file> renovate.log.age > renovate.log
```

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
5. Create an age key pair (`age-keygen -o renovate-log.key`, kept off this
   repository) and set its public key, `age1…`, as the repository variable
   `RENOVATE_LOG_RECIPIENT`.
6. Dispatch the workflow once and read its log, then the decrypted artifact.

`ci.yml` validates `config.js` and `renovate.json` with the Renovate version
`renovate.yml` pins, and lints the workflows: Renovate merges an update of this
repository only once these checks pass.

Renovate's repository cache is kept between runs (`actions/cache`), so a run
skips what has not changed: Actions minutes are counted on this private
repository. Dispatch the workflow with `repo_cache: reset` to start from an
empty cache, or `disabled` to run without one.
