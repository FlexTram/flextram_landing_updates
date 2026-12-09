/* Visitor journey for lead emails (added 2026-12-09).
   Loaded on every page. Records, in this browser only (no cookies, nothing sent
   anywhere on its own):
     - this visit: where they came from, the page they landed on, every page after
       it, and PDF downloads;
     - their first-ever visit and how many visits they've made.
   On pages with a Formspree form it adds hidden journey_* fields, so the lead
   email says how the person found the site. Scripts that build their own
   FormData (savings calculator, route planner) call ftJourney.appendTo(fd).
   Disclosed in /privacy ("Information you send us"). */
(function () {
  var LS = 'ftJourney', SS = 'ftJourneyVisit', MAX = 25;
  function get(store, k) { try { return JSON.parse(store.getItem(k)) || null; } catch (e) { return null; } }
  function put(store, k, v) { try { store.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function path() { var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/'); return p || '/'; }
  function source() {
    var q = new URLSearchParams(location.search), utm = [];
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) utm.push(q.get(k)); });
    var ref = '';
    try { if (document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h !== location.hostname.replace(/^www\./, '')) ref = h; } } catch (e) {}
    return { ref: ref || 'direct / unknown', utm: utm.join(' / ') };
  }

  var visit = get(sessionStorage, SS), first = get(localStorage, LS);
  if (!visit) {
    var s = source();
    visit = { date: today(), ref: s.ref, utm: s.utm, landing: path(), pages: [] };
    if (!first) first = { date: visit.date, ref: visit.ref, utm: visit.utm, landing: visit.landing, visits: 0 };
    first.visits = (first.visits || 0) + 1;
    put(localStorage, LS, first);
  }
  function add(step) {
    if (visit.pages[visit.pages.length - 1] !== step) visit.pages.push(step);
    if (visit.pages.length > MAX) visit.pages = visit.pages.slice(0, 3).concat(['…'], visit.pages.slice(-(MAX - 4)));
    put(sessionStorage, SS, visit);
  }
  add(path());
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*=".pdf"]');
    if (a) add('downloaded ' + (/In-The-Field/.test(a.href) ? 'field sheet' : a.href.split('/').pop().split('?')[0]));
  }, true);

  function describe(v) {
    var from = v.utm ? 'tagged link ' + v.utm + (v.ref !== 'direct / unknown' ? ' via ' + v.ref : '') : v.ref;
    return 'from ' + from + ', landed on ' + v.landing + ', ' + v.date;
  }
  function fields() {
    first = get(localStorage, LS) || first;
    return {
      journey_this_visit: describe(visit),
      journey_pages: visit.pages.join(' › '),
      journey_first_visit: first && first.visits > 1 ? describe(first) : 'this is their first visit',
      journey_visit_count: String(first ? first.visits : 1)
    };
  }
  window.ftJourney = {
    fields: fields,
    appendTo: function (fd) { var f = fields(); Object.keys(f).forEach(function (k) { fd.set(k, f[k]); }); return fd; }
  };

  // Formspree forms: add the hidden fields now, refresh them on submit (capture
  // phase, so they're current before form-submit.js reads the form).
  function fill(form) {
    var f = fields();
    Object.keys(f).forEach(function (k) {
      var i = form.querySelector('input[name="' + k + '"]');
      if (!i) { i = document.createElement('input'); i.type = 'hidden'; i.name = k; form.appendChild(i); }
      i.value = f[k];
    });
  }
  var forms = document.querySelectorAll('form[action*="formspree.io"]');
  Array.prototype.forEach.call(forms, function (form) {
    fill(form);
    form.addEventListener('submit', function () { fill(form); }, true);
  });
})();
