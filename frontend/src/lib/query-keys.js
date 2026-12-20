export const qk = {
  me: () => ["me"],
  summary: () => ["summary"],
  links: (params = {}) => ["links", "list", params],
  linksRoot: () => ["links"],
  linkCounts: () => ["links", "counts"],
  analyticsOverview: (linkId = null) => ["analytics", "overview", linkId || "all"],
  analyticsClicks: (days = 30, linkId = null) => ["analytics", "clicks", days, linkId || "all"],
  analyticsTopLinks: (limit = 5, linkId = null) => ["analytics", "top-links", limit, linkId || "all"],
  analyticsCountries: (limit = 6, linkId = null) => ["analytics", "countries", limit, linkId || "all"],
  analyticsHeatmap: (days = 30, linkId = null) => ["analytics", "heatmap", days, linkId || "all"],
};
