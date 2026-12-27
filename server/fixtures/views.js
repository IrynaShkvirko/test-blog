// Distribution settings used by scripts/seed.js to generate BlogView records
export const viewConfig = {
  totalViews: 800, // REQ-7.8: 500-1000 views in total
  daysBack: 180,
  uniqueVisitors: 300, // fewer visitors than views -> some repeat views
  categoryMultipliers: {
    Technology: 1.0,
    Lifestyle: 0.75,
    Startup: 0.5,
    Finance: 0.3
  },
  weekdayBias: { weekday: 1.0, weekend: 0.5 },
  growthFactor: 2, // newest day is (1 + growthFactor)x as likely as the oldest
  referrerDistribution: {
    direct: 0.5,
    search: 0.25,
    social: 0.15,
    other: 0.1
  }
}
