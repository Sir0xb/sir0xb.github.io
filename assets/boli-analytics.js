/* Boliball analytics + channel attribution.
 *
 * Existing product events keep their original paths:
 *   ball-shake, mode-switch, share-card, daily-ball
 *
 * Attribution copies are additional events so the existing stats dashboard can
 * separate channels without a backend change:
 *   channel-pageview-<channel>
 *   channel-<event>-<channel>
 *   blog-cta and blog-cta-<article-slug>
 *   article-<event>-<article-slug> for shake/share/daily conversions
 *
 * Channels: direct, x, search-google, search-bing, search-duckduckgo,
 * search-yahoo, search-baidu, search-yandex, referral, article.
 * Acquisition channel is first-touch within the browser session. Internal
 * navigation does not overwrite it. Article slug is kept separately as `via`.
 */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  window.boliInitialMode = params.get("mode") || "";
  window.boliTrack = function () {};

  if (!["www.boliball.com", "boliball.com"].includes(window.location.hostname) ||
      document.querySelector('meta[name="robots"][content*="noindex"]')) {
    return;
  }

  function hostOf(url) {
    try { return new URL(url).hostname.toLowerCase(); } catch (e) { return ""; }
  }
  function safeSlug(value) {
    return String(value || "").toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  }
  function searchChannel(value) {
    var v = String(value || "").toLowerCase();
    if (v === "google" || v.indexOf("google.") !== -1 || v.indexOf(".google.") !== -1) return "search-google";
    if (v === "bing" || v.indexOf("bing.com") !== -1) return "search-bing";
    if (v === "duckduckgo" || v.indexOf("duckduckgo.") !== -1) return "search-duckduckgo";
    if (v === "yahoo" || v.indexOf("search.yahoo.") !== -1) return "search-yahoo";
    if (v === "baidu" || v.indexOf("baidu.com") !== -1) return "search-baidu";
    if (v === "yandex" || v.indexOf("yandex.") !== -1) return "search-yandex";
    return "";
  }
  function detectChannel() {
    var utm = (params.get("utm_source") || "").toLowerCase();
    var from = (params.get("from") || "").toLowerCase();
    var refHost = hostOf(document.referrer || "");

    if (utm === "x" || utm === "twitter" ||
        ["t.co", "x.com", "www.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"].includes(refHost)) {
      return "x";
    }
    var byUtm = searchChannel(utm);
    if (byUtm) return byUtm;
    var byRef = searchChannel(refHost);
    if (byRef) return byRef;
    if (from.indexOf("blog-") === 0) return "article";
    if (refHost && refHost !== window.location.hostname) return "referral";
    return "direct";
  }

  var channel = "";
  var via = "";
  try {
    channel = window.sessionStorage.getItem("boli_channel") || "";
    via = window.sessionStorage.getItem("boli_via") || "";
  } catch (e) {}

  var detected = detectChannel();
  if (!channel || (channel === "direct" && detected !== "direct")) channel = detected;

  var from = params.get("from") || "";
  if (from.indexOf("blog-") === 0) via = safeSlug(from.slice(5));
  var blogMatch = window.location.pathname.match(/^\/blog\/([^/]+)\/?$/);
  if (blogMatch) via = safeSlug(blogMatch[1]);

  try {
    window.sessionStorage.setItem("boli_channel", channel);
    if (via) window.sessionStorage.setItem("boli_via", via);
  } catch (e) {}

  window.boliChannel = channel;
  window.boliVia = via;

  /* Remove campaign/internal parameters from the visible URL after capture.
     Canonical tags already keep pageview paths clean; this also prevents a
     copied URL from re-attributing a later direct visit. */
  if (params.has("utm_source") || params.has("utm_medium") || params.has("utm_campaign") ||
      params.has("from") || params.has("mode")) {
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "from", "mode"]
      .forEach(function (key) { params.delete(key); });
    var clean = window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash;
    window.history.replaceState(null, "", clean);
  }

  var queue = [];
  var loaded = false;
  function send(path, title) {
    var payload = { path: path, title: title, event: true };
    if (loaded && window.cloudcounter && window.cloudcounter.count) {
      window.cloudcounter.count(payload);
    } else {
      queue.push(payload);
    }
  }
  function suffix() {
    return " [channel: " + channel + (via ? "; via: blog/" + via : "") + "]";
  }

  window.boliTrack = function (path, title) {
    send(path, title + suffix());
    send("channel-" + path + "-" + channel, title + " [channel: " + channel + "]");
    if (via && ["ball-shake", "share-card", "daily-ball"].includes(path)) {
      send("article-" + path + "-" + via, title + " [article: " + via + "; channel: " + channel + "]");
    }
  };

  function trackPageChannel() {
    send("channel-pageview-" + channel, document.title + suffix());
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    while (target && target !== document.body) {
      var slug = target.getAttribute && target.getAttribute("data-boli-cta");
      if (slug) {
        via = safeSlug(slug);
        window.boliVia = via;
        try { window.sessionStorage.setItem("boli_via", via); } catch (e) {}
        send("blog-cta", "Blog CTA (" + via + ")" + suffix());
        send("blog-cta-" + via, "Blog CTA (" + via + ") [channel: " + channel + "]");
        send("channel-blog-cta-" + channel, "Blog CTA (" + via + ") [channel: " + channel + "]");
        return;
      }
      target = target.parentElement;
    }
  });

  var script = document.createElement("script");
  script.async = true;
  script.src = "https://stats.boliball.com/count.js";
  script.onload = function () {
    loaded = true;
    queue.splice(0).forEach(function (payload) {
      if (window.cloudcounter && window.cloudcounter.count) window.cloudcounter.count(payload);
    });
  };
  document.head.appendChild(script);
  trackPageChannel();
})();
