/* Backend log mirror (additive wiring, not app code — remove this file and its
   index.html script tag to disable).

   Patches window.fetch so every /api/ call prints one line in this console,
   and every POST /ask expands into the backend's own resolution log, read from
   the X-RAIN-Backend-Log header the Ultra v3 API attaches (persona, input,
   which matching rung answered, flow key, capability, latency). Only active
   in http mode — recorded mode makes no fetch calls. */
(function () {
  if (window.__rainBackendConsole) return;
  window.__rainBackendConsole = true;

  var origFetch = window.fetch.bind(window);

  function shortUrl(url) {
    var i = url.indexOf("/api/");
    return i === -1 ? url : url.slice(i);
  }

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf("/api/") === -1) return origFetch(input, init);
    var method =
      (init && init.method) || (typeof input === "object" && input && input.method) || "GET";
    var t0 = (window.performance || Date).now();

    return origFetch(input, init).then(function (res) {
      try {
        var ms = Math.round(((window.performance || Date).now()) - t0);
        var head = method + " " + shortUrl(url) + " -> " + res.status + " (" + ms + " ms)";
        var raw = res.headers.get("X-RAIN-Backend-Log");
        if (raw) {
          var entry = JSON.parse(raw);
          var live = entry.live === true ? " [LIVE DATA]" : "";
          console.groupCollapsed(
            "%c[backend]%c " + head + (entry.flowKey ? "  flow: " + entry.flowKey : "") + live,
            "color:#7c3aed;font-weight:bold",
            ""
          );
          var summary = {};
          for (var k in entry) if (k !== "dataSources") summary[k] = entry[k];
          if (console.table) console.table(summary);
          else console.log(summary);
          if (entry.dataSources && entry.dataSources.length) {
            console.log(
              "%cdata sources%c " + entry.dataSources.length + " call(s) into rain_v3:",
              "color:#059669;font-weight:bold",
              ""
            );
            if (console.table) console.table(entry.dataSources);
            else console.log(entry.dataSources);
          }
          console.groupEnd();
        } else {
          console.log("%c[backend]%c " + head, "color:#7c3aed;font-weight:bold", "");
        }
      } catch (e) {
        /* console mirroring must never break the app */
      }
      return res;
    });
  };
})();
