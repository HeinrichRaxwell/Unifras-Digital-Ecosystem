/* Uji kandidat sumber JADWAL rilis ekonomi (bukan cuma data historis).
   Kalender butuh: tanggal rilis mendatang + nilai aktual saat terbit. */
const UA = 'UnifrasBot/1.0 (+https://unifras.com)';

const UJI = [
  // Jadwal resmi yang diterbitkan sebagai berkas/feed
  ['BLS jadwal rilis (ics)', 'https://www.bls.gov/schedule/news_release/2026_sched.htm'],
  ['BLS API v2 seri CPI', 'https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0'],
  ['BEA jadwal', 'https://apps.bea.gov/rss/rss.xml'],
  ['Census jadwal ekonomi', 'https://www.census.gov/economic-indicators/calendar.xml'],
  ['Census indikator API', 'https://api.census.gov/data/timeseries/eits/resconst?get=cell_value,time_slot_id&time=2026&category_code=TOTAL&data_type_code=TOTAL&seasonally_adj=yes&for=us:*'],
  ['Federal Reserve feed', 'https://www.federalreserve.gov/feeds/press_all.xml'],
  ['Fed H.41 feed', 'https://www.federalreserve.gov/feeds/h41.xml'],
  ['ECB kalender rilis RSS', 'https://www.ecb.europa.eu/rss/press.html'],
  ['ECB press RSS', 'https://www.ecb.europa.eu/press/rss/press.html'],
  ['Eurostat jadwal', 'https://ec.europa.eu/eurostat/api/dissemination/sdmx/2.1/data/prc_hicp_manr/?format=JSON&lastTimePeriod=1'],
  ['Eurostat release calendar', 'https://ec.europa.eu/eurostat/release-calendar/rss'],
  ['ONS UK rilis', 'https://api.beta.ons.gov.uk/v1/datasets?limit=2'],
  ['BPS Indonesia web API', 'https://webapi.bps.go.id/v1/api/list/model/news/lang/ind/domain/0000/key/demo/'],
  ['BPS pressrelease HTML', 'https://www.bps.go.id/id/pressrelease'],
  ['Bank Indonesia siaran pers', 'https://www.bi.go.id/id/publikasi/ruang-media/news-release/default.aspx'],
  ['BI RSS', 'https://www.bi.go.id/_layouts/15/listfeed.aspx?List=news-release'],
  ['IDX ringkasan', 'https://www.idx.co.id/primary/StockData/GetSecuritiesStock?start=0&length=2'],
  ['Trading Economics kalender (gratis?)', 'https://api.tradingeconomics.com/calendar?c=guest:guest'],
  ['FinancialModelingPrep kalender demo', 'https://financialmodelingprep.com/api/v3/economic_calendar?apikey=demo'],
  ['Nasdaq Data Link', 'https://data.nasdaq.com/api/v3/datasets/FRED/GDP.json?rows=1'],
  ['investpy/investing (HTML)', 'https://www.investing.com/economic-calendar/'],
  ['OECD SDMX', 'https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_CLI,4.1/IDN.M.LI...AA...H?lastNObservations=1&format=jsondata'],
  ['IMF SDMX data CPI IDN', 'https://api.imf.org/external/sdmx/2.1/data/IFS/M.ID.PCPI_IX?startPeriod=2026'],
  ['BIS SDMX v1', 'https://stats.bis.org/api/v1/data/WS_CBPOL/M.ID/all?detail=dataonly&lastNObservations=1'],
  ['World Bank lastupdated', 'https://api.worldbank.org/v2/sources/2?format=json'],
];

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const TRANSIEN = /EAI_AGAIN|ENOTFOUND|CONNECT_TIMEOUT|TIMEOUT|ECONNRESET|ETIMEDOUT|UND_ERR_SOCKET/i;

async function sekali(url) {
  const ac = new AbortController();
  const jam = setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch(url, { signal: ac.signal, headers: { 'user-agent': UA, accept: '*/*' } });
    const teks = Buffer.from((await r.arrayBuffer()).slice(0, 1200)).toString('utf8').replace(/\s+/g, ' ');
    return { ok: true, status: r.status, tipe: (r.headers.get('content-type') || '').split(';')[0], teks };
  } catch (e) {
    return { ok: false, galat: e.name === 'AbortError' ? 'TIMEOUT' : String(e.cause?.code || e.message).slice(0, 40) };
  } finally {
    clearTimeout(jam);
  }
}

async function uji([nama, url]) {
  const t0 = Date.now();
  let r = await sekali(url);
  /* Galat jaringan lokal transien: ulangi sampai 3x sebelum menyebut sumber mati. */
  for (let c = 0; c < 3 && !r.ok && TRANSIEN.test(r.galat); c++) {
    await tidur(2000 * (c + 1));
    r = await sekali(url);
  }
  const ms = String(Date.now() - t0).padStart(6);
  if (!r.ok) {
    console.log(`MATI ${ms}ms ${nama.padEnd(36)} ${r.galat}`);
    return;
  }
  const tanda = r.status >= 200 && r.status < 300 ? 'OK  ' : 'H' + r.status;
  console.log(`${tanda.padEnd(5)}${ms}ms ${nama.padEnd(36)} ${r.tipe}`);
  if (r.status < 300) console.log(`       ${r.teks.slice(0, 220)}`);
}

for (const u of UJI) await uji(u);
process.exit(0);
