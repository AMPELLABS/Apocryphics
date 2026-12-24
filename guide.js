/* How to use this site. One file for every page of apocryphics.dev.
   A page takes it with one line before </body>:  <script src="/guide.js" defer></script>
   The words live in GUIDE below, one list per kind of page. */
(function () {
  "use strict";
  var GUIDE = {
    front: {
      after: "header.top",
      steps: [
        "Drag the red number, or tap one of the Jump to buttons, to change the answer to one plus one.",
        "Read under it which law of ordinary arithmetic that answer gives up, and which roads lead to it.",
        "Scroll down to the conjecture pages and open any title that catches your eye.",
        "Open the atlas to see how all the ideas connect."
      ]
    },
    plate: {
      after: "header.top",
      steps: [
        "Read the small line above the title. It says how far the idea has been checked.",
        "Start on the tab In plain words, which explains the idea with an everyday picture.",
        "Switch to the tab The technical page when you want the formulas, the tests and the sources.",
        "Tap Apocryphics at the top to go back to the front page, or The atlas to see what this idea connects to."
      ]
    },
    web: {
      after: "body > div",
      steps: [
        "Each dot is an idea and each line is a relation between two ideas. Click a dot to read about it at the side.",
        "Type a name into Find a node to go straight to an idea.",
        "Press Bend this node to see everything that moves when that idea changes, and choose a name beside Path to for the chain between two ideas.",
        "Drag to move the web and use the plus and minus buttons to zoom. List shows the same ideas as a list, and Tesseract of theories shows sixteen theories of physics on one shape.",
        "Press Clear to start again."
      ]
    },
    phone: {
      after: ".wrap > div",
      steps: [
        "Tap any idea on the first screen to open it. One idea then fills the screen with its strongest relations drawn round it.",
        "Tap any idea in the drawing or in the lists under it to travel there.",
        "Type into Find an idea to search for one by name.",
        "The names under the search box are where you have been. Tap one to go back, or tap Atlas to return to the start."
      ]
    },
    tesseract: {
      after: "body > .bar",
      steps: [
        "Each corner of the shape is one theory of physics. Tap a corner to read which theory it is.",
        "Each line switches one constant of nature on or off, so two corners joined by a line differ by one switch.",
        "Press Pause to stop the shape turning.",
        "Tap Atlas at the top to see how the ideas connect."
      ]
    }
  };
  var SITE = [
    ["/", "The front page", "lets you change the answer to one plus one and see what each answer costs."],
    ["/#plates", "The conjecture pages", "each explain one idea, in plain words first. The site calls them plates."],
    ["/atlas/", "The atlas", "draws how the ideas connect."]
  ];

  var path = location.pathname.replace(/index\.html$/, "");
  var kind = path.indexOf("/atlas/phone/tesseract") === 0 ? "tesseract"
    : path.indexOf("/atlas/phone") === 0 ? "phone"
    : path.indexOf("/atlas") === 0 ? "web"
    : path.indexOf("/plates/") === 0 ? "plate" : "front";
  var g = GUIDE[kind];
  var anchor = document.querySelector(g.after);
  if (!anchor || document.getElementById("guide")) return;

  var css = document.createElement("style");
  css.textContent =
    "#guide{font-family:Literata,Georgia,'Times New Roman',serif;color:var(--ink);margin:0;border-bottom:1px solid var(--ink)}" +
    "#guide *{box-sizing:border-box}" +
    "#guide-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;margin:0;padding:10px max(3vw,16px);border:0;border-radius:0;background:var(--ink);color:var(--paper,var(--bg));font:600 16px/1.2 Literata,Georgia,serif;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    "#guide-btn:focus-visible{outline:3px solid var(--blue,var(--pru));outline-offset:-3px}" +
    "#guide-btn .q{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:var(--paper,var(--bg));color:var(--ink);font:700 15px/1 Georgia,serif}" +
    "#guide-btn .say{margin-left:auto;font:13px/1 'IBM Plex Mono',ui-monospace,Menlo,monospace;font-weight:400;opacity:.85;white-space:nowrap}" +
    "#guide-body{padding:16px max(3vw,16px) 18px;background:var(--pane);font-size:17px;line-height:1.5}" +
    "#guide-body[hidden]{display:none}" +
    "#guide-body .cols{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:10px 44px;max-width:1240px}" +
    "#guide-body h2{font:600 13px/1.3 'IBM Plex Mono',ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin:0 0 8px;padding:0;border:0}" +
    "#guide-body ol,#guide-body ul{margin:0;padding:0 0 0 1.3em}" +
    "#guide-body li{margin:0 0 7px;padding:0}" +
    "#guide-body a{color:var(--blue,var(--pru));font-weight:600}" +
    "#guide-body .note{margin:10px 0 0;color:var(--mute);font-size:15px;max-width:1240px}" +
    "@media (max-width:760px){#guide-body .cols{grid-template-columns:minmax(0,1fr)}#guide-body{font-size:16px}#guide-btn{padding:10px 16px}#guide-body{padding:14px 16px 16px}}";
  document.head.appendChild(css);

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  var box = el("section"); box.id = "guide"; box.setAttribute("aria-label", "How to use this site");
  var btn = el("button"); btn.id = "guide-btn"; btn.type = "button"; btn.setAttribute("aria-controls", "guide-body");
  btn.appendChild(el("span", "?", "q"));
  btn.appendChild(el("span", "How to use this site"));
  var say = el("span", "", "say"); btn.appendChild(say);
  var body = el("div"); body.id = "guide-body";
  var cols = el("div", "", "cols");

  var a = el("div"); a.appendChild(el("h2", "On this page"));
  var ol = el("ol"); g.steps.forEach(function (s) { ol.appendChild(el("li", s)); }); a.appendChild(ol);
  var b = el("div"); b.appendChild(el("h2", "The whole site"));
  var ul = el("ul");
  SITE.forEach(function (r) {
    var li = el("li"); var link = el("a", r[1]); link.href = r[0];
    li.appendChild(link); li.appendChild(document.createTextNode(" " + r[2])); ul.appendChild(li);
  });
  b.appendChild(ul);
  cols.appendChild(a); cols.appendChild(b); body.appendChild(cols);
  body.appendChild(el("p", "Every idea on this site is a conjecture unless its page says otherwise, and each page says how far it has been checked.", "note"));
  box.appendChild(btn); box.appendChild(body);

  var key = "apocryphics-guide-closed-" + kind;
  function set(open) {
    body.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    say.textContent = open ? "Close" : "Open";
  }
  /* Open on a first visit where there is room. On a phone the bar stays shut until tapped,
     so the page under it is not pushed off the screen. */
  var seen = null;
  try { seen = localStorage.getItem(key); } catch (e) {}
  set(seen === null ? window.innerWidth > 760 : seen === "0");
  btn.addEventListener("click", function () {
    var open = body.hidden;
    set(open);
    try { localStorage.setItem(key, open ? "0" : "1"); } catch (e) {}
  });

  anchor.insertAdjacentElement("afterend", box);
  if (kind !== "tesseract") anchor.style.borderBottom = "0";
})();
