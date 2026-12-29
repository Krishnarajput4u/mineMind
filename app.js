import { summarizeValues as summarize } from './baseline.mjs';
import { METRICS, inspectImportFile, validateMappedImport } from './importer.mjs';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const menuButton = $('.menu-toggle');
const nav = $('#primary-nav');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
$$('#primary-nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

// Demo values are synthetic and isolated from uploaded files.
const demo = {
  hrv: [48, 50, 53, 49, 51, 55, 52, 54, 50, 52, 56, 52, 51, 55, 53, 57, 52, 54, 51, 55, 58, 54, 52, 56, 53, 57, 55, 52, 54, 56, 53, 55, 52, 56, 54, 55, 51],
  rhr: [60, 58, 59, 57, 61, 58, 59, 57, 58, 56, 59, 58, 57, 60, 58, 57, 59, 56, 58, 57, 58, 56, 57, 59, 58, 57, 56, 58, 59, 57, 58, 56, 57, 58, 57, 58, 58],
  sleep: [7.1, 7.4, 7.8, 6.9, 7.3, 7.6, 7.5, 7.2, 7.7, 7.3, 7.9, 7.5, 7.1, 7.4, 7.8, 7.2, 7.6, 7.4, 7.3, 7.7, 7.5, 7.2, 7.8, 7.6, 7.3, 7.4, 7.7, 7.5, 7.1, 7.6, 7.4, 7.8, 7.5, 7.2, 7.6, 7.4, 7.4]
};

function assertBaseline() {
  const result = summarize([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], [15]);
  console.assert(result.status === 'provisional' && result.referenceMedian === 7.5 && result.recentMedian === 15, 'Baseline median self-check failed');
  console.assert(summarize([1, 2, 3], [4]).status === 'insufficient', 'Insufficient-data self-check failed');
}
assertBaseline();

function valuesToPath(values, width = 220, height = 43) {
  const min = Math.min(...values); const max = Math.max(...values); const spread = max - min || 1;
  return values.map((value, index) => `${index ? 'L' : 'M'}${(index / (values.length - 1) * width).toFixed(1)} ${(height - (value - min) / spread * (height - 8) - 4).toFixed(1)}`).join(' ');
}

const content = $('#demo-content');
const title = $('#view-title');
let activeView = 'overview';

function metricCard(label, value, unit, history, hint) {
  return `<article class="metric-card"><span>${label}</span><div class="metric-main"><strong>${value}</strong><small>${unit}</small></div><p>${hint}</p><svg viewBox="0 0 220 43" aria-hidden="true"><path d="${valuesToPath(history)}"/></svg></article>`;
}

function renderOverview() {
  title.textContent = 'A steady place to start.';
  const hrv = summarize(demo.hrv.slice(0, 30), demo.hrv.slice(30)); const rhr = summarize(demo.rhr.slice(0, 30), demo.rhr.slice(30)); const sleep = summarize(demo.sleep.slice(0, 30), demo.sleep.slice(30));
  content.innerHTML = `<div class="dashboard-welcome"><div><strong>A personal pattern takes time.</strong><p>Here is a sample view built from synthetic daily measurements.</p></div><span class="coverage-pill">${hrv.availableDays} reference days</span></div><div class="metric-grid">${metricCard('HEART RATE VARIABILITY', demo.hrv.at(-1), 'ms', demo.hrv, `Personal reference ${hrv.referenceMedian} ms`)}${metricCard('RESTING HEART RATE', demo.rhr.at(-1), 'bpm', demo.rhr, `Personal reference ${rhr.referenceMedian} bpm`)}${metricCard('SLEEP DURATION', demo.sleep.at(-1).toFixed(1), 'hrs', demo.sleep, `Personal reference ${sleep.referenceMedian.toFixed(1)} hrs`)}</div><div class="dashboard-lower"><section class="lower-card"><h4>One thing to notice</h4><div class="insight-row"><span class="insight-star">✳</span><div><strong>Measurements are close to this example's reference.</strong><br>Small day-to-day changes are visible. This synthetic sample does not imply a health conclusion.</div></div></section><section class="lower-card"><h4>Recent sleep · sample</h4><div class="mini-bars">${demo.sleep.slice(-7).map((value, index) => `<span style="height:${35 + (value - 6.5) * 38}px" data-day="${['M','T','W','T','F','S','S'][index]}"></span>`).join('')}</div></section></div>`;
}

function renderTrends() {
  title.textContent = 'Your history, in view.';
  const hrv = summarize(demo.hrv.slice(0, 30), demo.hrv.slice(30));
  const path = valuesToPath(demo.hrv, 900, 160);
  content.innerHTML = `<section class="trend-panel"><div class="panel-heading"><h4>Heart rate variability</h4><span>ms · daily sample values</span></div><svg class="trend-svg" viewBox="0 0 900 160" preserveAspectRatio="none" role="img" aria-label="Synthetic HRV values over 37 days"><rect class="range" x="0" y="34" width="900" height="92" rx="5"></rect><path d="${path}"></path></svg><div class="trend-x"><span>37 days ago</span><span>30-day reference window</span><span>Today</span></div><div class="trend-note">Synthetic sample reference median: <strong>${hrv.referenceMedian} ms</strong>. Each date contributes one daily value; the shaded area is illustrative. This is not a medical range.</div></section><p class="import-tip">In a connected product, charts would show your validated imported records and label missing dates. This preview only uses its disclosed synthetic sample.</p>`;
}

function renderCheckin() {
  title.textContent = 'A little context, if useful.';
  content.innerHTML = `<form class="checkin-form" id="checkin-form"><div class="form-card"><label for="sleep-quality">How would you describe your sleep quality recently?</label><select id="sleep-quality" name="sleep"><option value="">Skip this question</option><option>Very restful</option><option>Mostly restful</option><option>Mixed</option><option>Not very restful</option></select></div><div class="form-card"><label for="activity">How active have you been recently?</label><select id="activity" name="activity"><option value="">Skip this question</option><option>Less active</option><option>About the same</option><option>More active</option></select></div><div class="form-card"><fieldset><legend>Perceived stress · optional</legend><input aria-label="Perceived stress from 1 to 5" type="range" name="stress" min="1" max="5" value="3"><div class="range-labels"><span>1 · Lower</span><span>5 · Higher</span></div></fieldset></div><div class="form-card"><label for="context">Anything else about your routine?</label><textarea id="context" name="context" maxlength="500" placeholder="Optional context (up to 500 characters)"></textarea></div><div class="form-actions"><button class="button" type="submit">Review check-in <span aria-hidden="true">↗</span></button><span class="form-note">Self-reported · kept only in this page preview</span></div></form>`;
  $('#checkin-form').addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const answers = [...data.entries()].filter(([key, value]) => key !== 'stress' ? String(value).trim() : false);
    const note = answers.length ? `${answers.length} optional response${answers.length === 1 ? '' : 's'} ready for review.` : 'No optional responses entered.';
    toast(`${note} Nothing was saved or sent.`);
  });
}

function renderImport() {
  title.textContent = 'Bring a file to preview.';
  content.innerHTML = `<div class="upload-zone"><span class="upload-icon">↥</span><strong>Choose a CSV or JSON file</strong><p>Preview happens in this browser. Files are not uploaded or retained.</p><input id="data-file" type="file" accept=".csv,.json,text/csv,application/json"></div><p class="import-tip">Choose a date field, then map each available measurement and confirm its unit. Missing values remain missing. Nothing is saved in this preview.</p><div id="file-preview" aria-live="polite"></div>`;
  $('#data-file').addEventListener('change', async event => {
    const file = event.target.files?.[0]; const result = $('#file-preview');
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { result.innerHTML = '<p class="preview-status">File is larger than the 5 MB preview limit.</p>'; return; }
    try {
      const text = await file.text(); const parsed = inspectImportFile(text, file.name);
      if (!parsed.headers.length || !parsed.records.length) throw new Error('No records or columns were found.');
      const options = parsed.headers.map(header => `<option value="${escapeHtml(header)}">${escapeHtml(header)}</option>`).join('');
      const mappingRows = Object.entries(METRICS).map(([metric, definition]) => `<div class="mapping-row"><label for="map-${metric}">${definition.label}</label><select id="map-${metric}" data-map-metric="${metric}"><option value="">Skip</option>${options}</select><select data-map-unit="${metric}" aria-label="Unit for ${definition.label}" disabled><option value="">Choose unit</option><option value="${definition.unit}">${definition.unit}</option></select></div>`).join('');
      result.innerHTML = `<p class="preview-status">${parsed.sourceRows} row(s) detected · ${parsed.headers.length} column(s). Map fields and confirm units:</p><form id="mapping-form" class="mapping-form"><div class="mapping-row"><label for="map-date">Record date</label><select id="map-date" required><option value="">Choose date column</option>${options}</select><span class="mapping-unit">ISO date or zoned timestamp</span></div>${mappingRows}<button class="button" type="submit">Validate preview <span aria-hidden="true">↗</span></button></form><div id="mapped-results" aria-live="polite"></div>`;
      $$('[data-map-metric]', result).forEach(select => select.addEventListener('change', () => {
        const unit = $(`[data-map-unit="${select.dataset.mapMetric}"]`, result);
        unit.disabled = !select.value; if (!select.value) unit.value = '';
      }));
      $('#mapping-form', result).addEventListener('submit', submitEvent => {
        submitEvent.preventDefault();
        const mapped = $$('[data-map-metric]', result).filter(select => select.value).map(select => ({ column: select.value, metric: select.dataset.mapMetric, unit: $(`[data-map-unit="${select.dataset.mapMetric}"]`, result).value }));
        const output = $('#mapped-results', result);
        try {
          const summary = validateMappedImport(parsed, { dateColumn: $('#map-date', result).value, metrics: mapped });
          const sample = summary.records.slice(0, 8);
          output.innerHTML = `<p class="preview-status">${summary.importedRecords} normalized measurement(s) · ${summary.rejectedRows} rejected row(s) · ${summary.duplicateRecords} exact duplicate(s) skipped · ${summary.missingMeasurements} missing value(s). Date range: ${summary.dateRange ? `${summary.dateRange.start} to ${summary.dateRange.end}` : 'none'}.</p><div class="preview-wrap"><table class="preview-table"><thead><tr><th>Date</th><th>Metric</th><th>Value</th><th>Unit</th></tr></thead><tbody>${sample.map(record => `<tr><td>${escapeHtml(record.date)}</td><td>${escapeHtml(METRICS[record.metric].label)}</td><td>${escapeHtml(String(record.value))}</td><td>${escapeHtml(record.unit)}</td></tr>`).join('')}</tbody></table></div>${summary.rejected.length ? `<p class="import-tip">${summary.rejected.slice(0, 5).map(item => `Row ${item.row}: ${escapeHtml(item.reason)}`).join('<br>')}</p>` : ''}<p class="import-tip">Preview only. These normalized measurements were not saved or sent.</p>`;
        } catch (error) { output.innerHTML = `<p class="preview-status">${escapeHtml(error.message || 'Could not validate this mapping.')}</p>`; }
      });
    } catch (error) { result.innerHTML = `<p class="preview-status">${escapeHtml(error.message || 'Could not read this file.')}</p>`; }
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

let toastTimer;
function toast(message) {
  const element = $('#toast'); element.textContent = message; element.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove('show'), 3000);
}

function showView(view) {
  activeView = view;
  $$('.side-link').forEach(button => {
    const selected = button.dataset.view === view;
    button.classList.toggle('active', selected);
    if (selected) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  if (view === 'trends') renderTrends();
  else if (view === 'checkin') renderCheckin();
  else if (view === 'import') renderImport();
  else renderOverview();
}
$$('.side-link').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
showView(activeView);
