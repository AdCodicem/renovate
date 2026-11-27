// Self-hosted Renovate for AdCodicem's repositories.
// The GitHub App's installations decide which repositories it can see;
// requireConfig leaves alone any repository without a renovate.json.
module.exports = {
  platform: "github",
  autodiscover: true,
  autodiscoverFilter: ["AdCodicem/*"],
  onboarding: false,
  requireConfig: "required",
  repositoryCache: "enabled",
  // Once the App exists, show its commits as the App (README, step 4):
  // gitAuthor: "<app-slug>[bot] <<bot-user-id>+<app-slug>[bot]@users.noreply.github.com>",
  // username: "<app-slug>[bot]",
};
