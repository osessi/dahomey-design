/* Demo package of Dahomey Design (fictional content). A plain SCORM 2004 client: finds the API, keeps state in suspend_data. */
(function () {
  "use strict";
  function findApi(win) {
    for (var i = 0; win && i < 10; i++) {
      try { if (win.API_1484_11) return win.API_1484_11; } catch (e) { return null; }
      if (win.parent === win) break;
      win = win.parent;
    }
    return null;
  }
  var api = findApi(window);
  var started = false;
  var course = {
    available: !!api,
    start: function () {
      if (!api || started) return;
      started = api.Initialize("") === "true";
      if (started && api.GetValue("cmi.completion_status") === "not attempted") api.SetValue("cmi.completion_status", "incomplete");
    },
    get: function (k) { return api && started ? api.GetValue(k) : ""; },
    set: function (k, v) { if (api && started) api.SetValue(k, String(v)); },
    save: function () { if (api && started) api.Commit(""); },
    state: function () { try { return JSON.parse(course.get("cmi.suspend_data") || "{}"); } catch (e) { return {}; } },
    keep: function (s) { course.set("cmi.suspend_data", JSON.stringify(s)); },
    learner: function () { return (course.get("cmi.learner_name") || "").split(/[ ,]+/)[0]; },
    next: function () {
      if (!api || !started) return;
      course.set("cmi.exit", "normal");
      if (api.GetValue("adl.nav.request_valid.continue") === "true") api.SetValue("adl.nav.request", "continue");
      api.Commit("");
      api.Terminate("");
      started = false;
    }
  };
  window.course = course;
  window.addEventListener("pagehide", function () { if (started) { course.set("cmi.exit", "suspend"); course.save(); } });
})();
