function forecastDemand(historical, recent) {
  const base = historical.slice(-4).reduce((a, b) => a + b, 0) / 4 || 1;
  const recentAvg = recent.slice(-2).reduce((a, b) => a + b, 0) / 2 || 0;
  const factor = Math.min(Math.max(recentAvg / base, 0.8), 1.5);
  return Math.round(base * factor);
}

module.exports = { forecastDemand };
