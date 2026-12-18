// Paste into Google Ads > Tools > Scripts, replace the key, and schedule it daily at 06:00-07:00.
// Reads spend and clicks only. It changes nothing in the account.
var KEY = 'PASTE_REPORT_GOOGLE_KEY_HERE';
var URL_TO = 'https://score.digisthub.com/api/report/google';

function main() {
  var day = function (n) { return Utilities.formatDate(new Date(Date.now() - n * 86400000), 'Asia/Bangkok', 'yyyy-MM-dd'); };
  var from = day(31), to = day(1), rows = [];
  var it = AdsApp.search(
    "SELECT segments.date, campaign.name, metrics.cost_micros, metrics.clicks, metrics.impressions " +
    "FROM campaign WHERE campaign.name LIKE 'TORI_%' AND metrics.impressions > 0 AND segments.date BETWEEN '" + from + "' AND '" + to + "'");
  while (it.hasNext()) {
    var r = it.next();
    rows.push({ date: r.segments.date, campaign: r.campaign.name, cost: Number(r.metrics.costMicros) / 1e6, clicks: Number(r.metrics.clicks), impressions: Number(r.metrics.impressions) });
  }
  var res = UrlFetchApp.fetch(URL_TO, {
    method: 'post', contentType: 'application/json', headers: { 'x-report-key': KEY },
    payload: JSON.stringify({ from: from, to: to, rows: rows })
  });
  Logger.log('ส่งแล้ว ' + rows.length + ' แถว: ' + res.getContentText());
}
