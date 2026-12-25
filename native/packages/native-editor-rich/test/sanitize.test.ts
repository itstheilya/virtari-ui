import { htmlToText, isSafeHref, isSafeImageSource, sanitizeHtml } from "../src/sanitize";

const HOSTILE = [
  "<script>alert(1)</script>",
  "<SCRIPT SRC=//evil.example/x.js></SCRIPT>",
  "<scr<script>ipt>alert(1)</scr</script>ipt>",
  "<script>alert(1)",
  "<img src=x onerror=alert(1)>",
  "<img src=\"x\" OnError = 'alert(1)'>",
  "<img/src=x/onerror=alert(1)>",
  "<img src=x onerror=\"alert(1)\"onload=alert(2)>",
  "<a href=\"javascript:alert(1)\">x</a>",
  "<a href=\"JaVaScRiPt:alert(1)\">x</a>",
  "<a href=\" javascript:alert(1)\">x</a>",
  "<a href=\"java\tscript:alert(1)\">x</a>",
  "<a href=\"java&#x09;script:alert(1)\">x</a>",
  "<a href=\"&#106;avascript:alert(1)\">x</a>",
  "<a href=\"&#x6A;avascript&colon;alert(1)\">x</a>",
  "<a href=\"jav&#x0A;ascript:alert(1)\">x</a>",
  "<a href=\"\u0001javascript:alert(1)\">x</a>",
  "<a href=\"vbscript:msgbox(1)\">x</a>",
  "<a href=\"data:text/html,<script>alert(1)</script>\">x</a>",
  "<a href=\"data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==\">x</a>",
  "<a href=\"intent://evil#Intent;scheme=http;end\">x</a>",
  "<a href=\"file:///etc/passwd\">x</a>",
  "<a href='x' onclick='alert(1)' onmouseover=alert(2)>x</a>",
  "<iframe src=\"javascript:alert(1)\"></iframe>",
  "<iframe srcdoc=\"<script>alert(1)</script>\"></iframe>",
  "<svg onload=alert(1)><script>alert(2)</script></svg>",
  "<svg><a xlink:href=\"javascript:alert(1)\">x</a></svg>",
  "<math><mi xlink:href=\"javascript:alert(1)\">x</mi></math>",
  "<object data=\"javascript:alert(1)\"></object>",
  "<embed src=\"javascript:alert(1)\">",
  "<form action=\"javascript:alert(1)\"><input type=submit formaction=\"javascript:alert(2)\"></form>",
  "<button formaction=javascript:alert(1)>x</button>",
  "<meta http-equiv=\"refresh\" content=\"0;url=javascript:alert(1)\">",
  "<link rel=stylesheet href=\"javascript:alert(1)\">",
  "<base href=\"javascript:alert(1)//\">",
  "<style>@import 'javascript:alert(1)';</style>",
  "<p style=\"background:url(javascript:alert(1))\">x</p>",
  "<p style=\"width: expression(alert(1))\">x</p>",
  "<p style=\"background:u\\72l(javascript:alert(1))\">x</p>",
  "<p style=\"color: red; behavior: url(x.htc)\">x</p>",
  "<span style=\"color:red\" onfocus=alert(1) autofocus tabindex=1>x</span>",
  "<!--<img src=\"--><img src=x onerror=alert(1)//\">",
  "<!-- comment --><p>ok</p><!-- <script>alert(1)</script> -->",
  "<![CDATA[<script>alert(1)</script>]]>",
  "<?xml version=\"1.0\"?><p>x</p>",
  "<img src=\"data:image/svg+xml,<svg onload=alert(1)>\">",
  "<img src=\"data:text/html,<script>alert(1)</script>\">",
  "<img src=\"javascript:alert(1)\">",
  "<mention text=\"@a\" indicator=\"@\" onclick=\"alert(1)\" data-id=\"javascript:alert(1)\">@a</mention>",
  "<a href=\"x\" href=\"javascript:alert(1)\">x</a>",
  "<a href=x\" onclick=\"alert(1)>x</a>",
  "<p title=\"><script>alert(1)</script>\">x</p>",
  "<p title='\"><img src=x onerror=alert(1)>'>x</p>",
  "<<script>alert(1)//<</script>",
  "<img src=x onerror\n=\nalert(1)>",
  "<template><script>alert(1)</script></template>",
  "<noscript><p title=\"</noscript><img src=x onerror=alert(1)>\">",
  "<textarea><script>alert(1)</script></textarea>",
  "<a href=\"//evil.example\" target=_blank onpointerdown=alert(1)>x</a>",
  "<div onwheel=alert(1) ONANIMATIONSTART=alert(2)>x</div>",
  "<video src=x onerror=alert(1)><source onerror=alert(2)></video>",
  "<audio src=x onerror=alert(1)></audio>",
  "<body onload=alert(1)>",
  "<input onfocus=alert(1) autofocus>",
  "<a href=\"javascript&colon;alert(1)\">x</a>",
  "<a href=\"\u200bjavascript:alert(1)\">x</a>",
  "<a href='javascript:alert(1)'>x</a><a href=javascript:alert(1)>y</a>",
  "<p onclick>x</p><p on=1>y</p>",
];

/** What must never survive, wherever it stood. */
function assertClean(out: string) {
  // Tags the pass leaves must come from its own writer: lower-case name, quoted attributes.
  for (const tag of out.match(/<[^>]*>/g) ?? []) {
    expect(tag).toMatch(/^<\/?[a-z][a-z0-9-]*(\s[a-z_][a-z0-9_.:-]*(="[^"<>]*")?)*\s*\/?>$/);
    expect(tag).not.toMatch(/^<\/?(script|style|iframe|object|embed|svg|math|form|input|button|meta|link|base|template|noscript|textarea|video|audio|body)\b/);
    // Words inside a quoted value are data. Only attribute names count.
    expect(tag.replace(/="[^"]*"/g, "")).not.toMatch(/\son[a-z]*(=|\s|>)/);
    expect(tag).not.toMatch(/(javascript|vbscript)\s*:/i);
    expect(tag).not.toMatch(/data:(?!image\/(png|jpe?g|gif|webp|avif|heic|heif|bmp)[;,])/i);
    expect(tag).not.toMatch(/\s(srcdoc|formaction|action)=/);
    expect(tag).not.toMatch(/url\(|expression\(|behavior/i);
  }
}

describe("sanitizeHtml on hostile input", () => {
  test.each(HOSTILE)("%s", (html) => {
    const out = sanitizeHtml(html);
    assertClean(out);
    // A second pass finds nothing more to remove.
    expect(sanitizeHtml(out)).toBe(out);
  });

  it("is clean when every sample is joined into one document", () => {
    assertClean(sanitizeHtml(HOSTILE.join("")));
    assertClean(sanitizeHtml(HOSTILE.join("\n<p>text</p>\n")));
  });

  it("drops an unsafe address and keeps the words", () => {
    expect(sanitizeHtml("<a href=\"javascript:alert(1)\">read</a>")).toBe("<a>read</a>");
    expect(sanitizeHtml("<p>a<script>alert(1)</script>b</p>")).toBe("<p>ab</p>");
    expect(sanitizeHtml("<p>1 < 2 and 3 > 2</p>")).toBe("<p>1 &lt; 2 and 3 > 2</p>");
  });

  it("removes everything after a script that never ends", () => {
    expect(sanitizeHtml("<p>a</p><script>alert(1)<p>b</p>")).toBe("<p>a</p>");
  });
});

describe("sanitizeHtml on the engine's own HTML", () => {
  const DOCUMENT = [
    "<html>",
    "<h1>Title</h1>",
    "<p style=\"text-align: center\">A <b>bold</b> <i>italic</i> <u>under</u> <s>strike</s> <code>code</code> word.</p>",
    "<p><a href=\"https://example.com/a?b=1&amp;c=2\">link</a> <a href=\"mailto:a@example.com\">mail</a> <a href=\"tel:+15550100\">call</a></p>",
    "<p><span style=\"color: #9E151E; background-color: #FDE7E4; font-size: 20px;\">styled</span></p>",
    "<p><mention text=\"@Ada\" indicator=\"@\" data-id=\"7\">@Ada</mention> <mention text=\"#release\" indicator=\"#\">#release</mention></p>",
    "<ul data-type=\"checkbox\">", "<li checked>done</li>", "<li>open</li>", "</ul>",
    "<ol>", "<li>one</li>", "</ol>",
    "<blockquote>", "<p>quote</p>", "</blockquote>",
    "<codeblock>", "<p>const a = 1;</p>", "</codeblock>",
    "<p><img src=\"https://example.com/a.png\" width=\"320\" height=\"180\"/></p>",
    "<br>",
    "</html>",
  ].join("\n");

  it("leaves it exactly as it is", () => {
    expect(sanitizeHtml(DOCUMENT)).toBe(DOCUMENT);
  });

  it("keeps plain text and entities", () => {
    expect(sanitizeHtml("Tom &amp; Jerry &lt;3")).toBe("Tom &amp; Jerry &lt;3");
    expect(sanitizeHtml("")).toBe("");
  });

  it("keeps a local or inline bitmap as an image source", () => {
    expect(sanitizeHtml("<img src=\"file:///tmp/a.jpg\" width=\"1\" height=\"1\"/>")).toContain("file:///tmp/a.jpg");
    expect(sanitizeHtml("<img src=\"data:image/png;base64,AAAA\">")).toContain("data:image/png;base64,AAAA");
  });
});

describe("addresses", () => {
  it.each(["https://example.com", "http://example.com", "HTTPS://EXAMPLE.COM", "mailto:a@example.com", "tel:+15550100", "sms:+15550100", "/docs/a", "#top", "docs/a.html", "//example.com/a", "?q=1"])("allows %s", (href) => {
    expect(isSafeHref(href)).toBe(true);
  });
  it.each(["javascript:alert(1)", " javascript:alert(1)", "java\nscript:alert(1)", "&#106;avascript:alert(1)", "vbscript:x", "data:text/html,x", "file:///etc/passwd", "intent://x", "app-settings:", "blob:https://example.com/1"])("refuses %s", (href) => {
    expect(isSafeHref(href)).toBe(false);
  });
  it("allows bitmaps and refuses scripts as image sources", () => {
    expect(isSafeImageSource("https://example.com/a.png")).toBe(true);
    expect(isSafeImageSource("blob:https://example.com/1")).toBe(true);
    expect(isSafeImageSource("content://media/1")).toBe(true);
    expect(isSafeImageSource("data:image/svg+xml,<svg/>")).toBe(false);
    expect(isSafeImageSource("javascript:alert(1)")).toBe(false);
  });
});

describe("htmlToText", () => {
  it("gives one line per block and no markup", () => {
    expect(htmlToText("<html>\n<h1>Title</h1>\n<p>One <b>two</b> &amp; three</p>\n<ul>\n<li>a</li>\n<li>b</li>\n</ul>\n</html>")).toBe("Title\nOne two & three\na\nb");
    expect(htmlToText("<p>a<script>alert(1)</script></p>")).toBe("a");
  });
});
