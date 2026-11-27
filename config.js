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
  // The App's bot identity, so commits show as adcodicem-renovate[bot].
  gitAuthor: "adcodicem-renovate[bot] <362000053+adcodicem-renovate[bot]@users.noreply.github.com>",
  username: "adcodicem-renovate[bot]",
};
