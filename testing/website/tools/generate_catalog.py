"""Generate testing/test-cases/catalog/website.json (WEB-001..WEB-300).

Scenario text for automated cases is taken from the Playwright test titles in testing/website/tests,
so the catalog and the executable tests cannot drift apart: every automated case's automation_ref is
"<spec file>#<exact test title>". Steps / expected results / classification are defined below.

Run:  python testing/website/tools/generate_catalog.py
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
WEB = HERE.parent
ROOT = WEB.parents[1]
OUT = ROOT / "testing" / "test-cases" / "catalog" / "website.json"
TITLE_RE = re.compile(r"""(['"])(\[WEB-(\d{3})\] [^\n]+?)\1""")

# ---------------------------------------------------------------- titles from specs
titles: dict[int, tuple[str, str]] = {}
for spec in sorted((WEB / "tests").glob("*.spec.ts")):
    for m in TITLE_RE.finditer(spec.read_text(encoding="utf-8")):
        n = int(m.group(3))
        if n in titles:
            raise SystemExit(f"duplicate test id WEB-{n:03d}")
        titles[n] = (spec.relative_to(ROOT).as_posix(), m.group(2))

# ---------------------------------------------------------------- module / type by range
RANGES = [
    (1, 15, "Launch & Page Load", "Functional"),
    (16, 35, "SEO & Document Head", "SEO"),
    (36, 52, "Header Navigation", "Functional"),
    (53, 56, "Skip Link", "Accessibility"),
    (57, 61, "Footer Navigation", "Functional"),
    (62, 65, "Scroll Behaviour", "Functional"),
    (66, 80, "Mobile Menu", "Functional"),
    (81, 95, "Hero", "Functional"),
    (96, 100, "Problem Section", "Content"),
    (101, 115, "Features Section", "Content"),
    (116, 135, "How It Works Tabs", "Functional"),
    (136, 185, "Courses (per language)", "Data Consistency"),
    (186, 195, "Courses (general)", "Functional"),
    (196, 220, "Try a Round (Sample Quiz)", "Functional"),
    (221, 223, "Under the Hood", "Content"),
    (224, 233, "FAQ", "Functional"),
    (234, 238, "Download CTA", "Functional"),
    (239, 245, "Footer", "Functional"),
    (246, 255, "Images", "Functional"),
    (256, 270, "Responsive Layout", "Responsive / Compatibility"),
    (271, 277, "Accessibility (axe-core)", "Accessibility"),
    (278, 282, "Keyboard & Assistive Technology", "Accessibility"),
    (283, 289, "Browser Security & Privacy", "Security"),
    (290, 294, "Performance UX", "Performance"),
    (295, 297, "Error Handling", "Negative / Error Handling"),
    (298, 300, "Manual Review", "Usability / Compatibility"),
]
TYPE_OVERRIDES = {
    7: "Reliability", 8: "Reliability", 9: "Reliability", 10: "Performance", 14: "Compatibility",
    22: "Accessibility", 32: "Accessibility", 33: "Accessibility", 48: "UI", 50: "UI", 52: "UI",
    78: "Accessibility", 79: "Accessibility", 80: "Accessibility", 82: "UI", 93: "Accessibility",
    94: "Accessibility", 95: "Accessibility", 109: "UI", 110: "Accessibility", 112: "Responsive",
    113: "Responsive", 115: "UI", 117: "Accessibility", 125: "Accessibility", 126: "Accessibility",
    127: "Accessibility", 128: "Accessibility", 129: "Accessibility", 130: "Accessibility",
    131: "Accessibility", 132: "Accessibility", 133: "Accessibility", 134: "Performance", 135: "Accessibility",
    188: "Data Consistency", 189: "Data Consistency", 190: "Data Consistency", 192: "Accessibility",
    193: "Accessibility", 194: "Accessibility", 195: "Accessibility", 207: "Accessibility",
    208: "UI", 209: "UI", 217: "Accessibility", 218: "Data Consistency", 219: "Accessibility",
    220: "Accessibility", 229: "Accessibility", 230: "UI", 231: "Data Consistency", 233: "Data Consistency",
    236: "Security", 237: "Security", 241: "Security", 244: "UI", 245: "Security",
    246: "Accessibility", 247: "Accessibility", 249: "Performance", 250: "Performance",
    251: "Performance", 252: "Performance", 253: "Performance", 254: "Accessibility",
}


def module_type(n):
    for a, b, m, t in RANGES:
        if a <= n <= b:
            return m, TYPE_OVERRIDES.get(n, t)
    raise KeyError(n)


HIGH = {1, 3, 4, 5, 7, 8, 9, 16, 18, 36, 37, 38, 39, 40, 41, 42, 44, 53, 56, 66, 68, 71, 73, 74, 84, 86, 91, 92,
        116, 118, 120, 121, 128, 131, 132, 186, 187, 188, 196, 200, 201, 202, 203, 204, 205, 212, 213, 215, 218, 219,
        224, 226, 227, 235, 236, 237, 241, 245, 246, 248, 256, 257, 258, 271, 277, 278, 283, 284, 285, 286, 287,
        288, 289, 290, 291, 297} | {136 + 5 * k + 2 for k in range(10)}
LOW = {17, 19, 23, 31, 34, 48, 52, 54, 82, 90, 94, 109, 114, 115, 223, 230, 238, 239, 243, 244, 263, 264, 300}
CRIT = {1, 3, 7, 9, 36, 37, 66, 68, 74, 196, 200, 201, 212, 235, 236, 284, 285, 288}
TRIVIAL = {17, 19, 31, 34, 243, 300}
MINOR = LOW | {20, 21, 24, 25, 26, 27, 28, 29, 30, 32, 33, 35, 45, 46, 47, 49, 50, 51, 55, 57, 58, 61, 62, 63, 65,
               69, 70, 72, 76, 77, 78, 79, 81, 83, 85, 87, 88, 89, 93, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104,
               105, 106, 107, 108, 110, 111, 112, 113, 117, 119, 122, 123, 124, 125, 126, 127, 133, 134, 193, 194,
               195, 197, 198, 199, 207, 208, 209, 217, 220, 221, 222, 225, 228, 231, 232, 233, 234, 240, 242, 247,
               249, 250, 251, 252, 254, 255, 265, 266, 267, 268, 269, 270, 281, 292, 294, 295, 296, 299}


def classify(n):
    pr = "High" if n in HIGH else "Low" if n in LOW else "Medium"
    sv = "Critical" if n in CRIT else "Trivial" if n in TRIVIAL else "Minor" if n in MINOR else "Major"
    return pr, sv


# ---------------------------------------------------------------- steps / expected per case
OPEN = "Open the home page at the base URL"
D = {}  # n -> (steps, expected, test_data)


def c(n, steps, expected, data="N/A"):
    D[n] = (steps if isinstance(steps, list) else [OPEN, steps], expected, data)


c(1, "Request '/' and read the HTTP status", "Status is 200 and the hero heading renders")
c(2, "Inspect the Content-Type header and document.characterSet", "Content-Type is text/html; character set is UTF-8")
c(3, "Wait for the hero heading; count children of #root", "#root contains rendered React markup")
c(4, "Count h1 elements and read their text", "Exactly one h1: 'Learn to code in minutes, not hours.'")
c(5, "List ids of the main > section elements", "Order is top, problem, how-it-works, features, courses, try, technology, faq, download")
c(6, "Query the banner, main and contentinfo roles", "Each landmark is present exactly once")
c(7, "Listen for pageerror events while the page loads", "No uncaught exceptions are raised")
c(8, ["Listen for console errors", OPEN, "Scroll from top to bottom in 600px steps", "Wait for network idle"], "No console error messages are logged")
c(9, ["Record every response and failed request", OPEN, "Scroll to the bottom", "Wait for network idle"], "No request fails and no response has status >= 400")
c(10, "Measure the time until the load event", "The load event fires in under 5 seconds")
c(11, "Check the h1 position and window.scrollY", "The headline is inside the viewport with scrollY = 0")
c(12, "Reload the page", "Headline and all 9 sections render again")
c(13, ["Open '/#faq' directly"], "The FAQ heading is scrolled into the viewport")
c(14, "Await document.fonts.ready; check 'Inter Variable' and 'Plus Jakarta Sans Variable'", "Both font families are available")
c(15, [OPEN, "Navigate to '/#courses'", "Press browser Back"], "URL returns to '/'")
c(16, "Read the document title", "Title is 'PlayNCode — Learn to code in minutes, not hours'")
c(17, "Measure the title length", "Title is at most 70 characters")
c(18, "Read meta[name=description]", "Description mentions '10 languages' and '92 lessons'")
c(19, "Measure the meta description length", "Length is between 50 and 200 characters")
c(20, "Read the lang attribute of <html>", "lang='en'")
c(21, "Read meta[name=viewport]", "Content contains width=device-width")
c(22, "Read meta[name=viewport]", "No user-scalable=no and no maximum-scale=1")
c(23, "Read meta[name=theme-color]", "Content is #008B79")
c(24, "Read meta[charset]", "charset is UTF-8")
c(25, "Request the href of link[rel=icon]", "HTTP 200 with a non-empty body")
c(26, "Request the href of link[rel=apple-touch-icon]", "HTTP 200 with Content-Type image/png")
c(27, "Read meta[property='og:type']", "Content is 'website'")
c(28, "Compare og:title with document.title", "They are identical")
c(29, "Read meta[property='og:description']", "Description is longer than 30 characters")
c(30, "Request og:image and read the PNG header", "HTTP 200; image is 512x512")
c(31, "Read meta[name='twitter:card']", "Content is 'summary'")
c(32, "Check every main > section (except hero) for an h2", "No section is missing an h2")
c(33, "List the heading levels in document order", "No heading jumps more than one level")
c(34, "Request /icon-192.png and /icon-512.png", "Both return HTTP 200")
c(35, "Fetch the raw HTML of '/'", "It references /assets/index-<hash>.js (module) and /assets/index-<hash>.css")

DESK = "Viewport 1280x800 (desktop)"
for n, (label, sid) in zip(range(38, 42), [("How it works", "how-it-works"), ("Features", "features"), ("Courses", "courses"), ("FAQ", "faq")]):
    c(n, [OPEN, f"Click '{label}' in the header navigation", "Wait for smooth scrolling to finish"],
      f"URL ends with #{sid}; the section top is 0-120px below the viewport top", DESK)
c(36, "Read the links of the 'Main' navigation", "Links are How it works, Features, Courses, FAQ", DESK)
c(37, "Collect every href starting with '#' and resolve the ids", "Every anchor target id exists in the DOM", DESK)
c(42, "Click 'Get the app' in the header", "URL ends with #download and the Download heading is visible", DESK)
c(43, [OPEN, "Scroll to y=3000", "Click the PlayNCode logo"], "URL ends with #top and scrollY < 10", DESK)
c(44, [OPEN, "Scroll to y=2500"], "Header bounding box y = 0 and header is visible", DESK)
c(45, "Inspect header classes at scrollY = 0", "Header has border-transparent and no backdrop blur", DESK)
c(46, "Scroll to y=50", "Header gets bg-white/85 and backdrop-blur-xl", DESK)
c(47, [OPEN, "Scroll to y=400", "Scroll back to y=0"], "Header returns to border-transparent", DESK)
c(48, "Measure the header bar height", "Height is 64px", DESK)
c(49, "Check the hamburger button and Main nav visibility", "Hamburger hidden, Main nav visible", DESK)
c(50, [OPEN, "Scroll to y=200", "Hit-test the point (centre, 30px)"], "The topmost element belongs to the header", DESK)
c(51, [OPEN, "Click 'Features'", "Compare eyebrow top with header bottom"], "Section eyebrow is below the fixed header", DESK)
c(52, [OPEN, "Hover the 'Features' link"], "Link text colour changes (skipped on touch devices: no hover)", DESK)
c(53, [OPEN, "Press Tab once"], "'Skip to content' link is focused (WebKit skipped: links not tabbable by default)")
c(54, "Measure the skip link width without focus", "Width <= 1px (sr-only)")
c(55, "Focus the skip link", "Link becomes visible (> 50px wide) inside the viewport")
c(56, [OPEN, "Focus the skip link", "Press Enter"], "URL ends with #main")
c(57, "Read links of footer nav 'Product'", "How it works, Features, Courses, Try a round", DESK)
c(58, "Read links of footer nav 'Resources'", "FAQ, Technology, Source code", DESK)
c(59, "Click footer 'Try a round'", "URL ends with #try; section aligned below header", DESK)
c(60, "Click footer 'Technology'", "URL ends with #technology; section aligned below header", DESK)
c(61, "Read target attributes of footer '#' links", "None has a target attribute", DESK)
c(62, "Read computed scroll-behavior of <html>", "scroll-behavior is 'smooth'", DESK)
c(63, "Read computed scroll-padding-top of <html>", "scroll-padding-top is 80px", DESK)
c(64, "Click 'See how it works' in the hero", "URL ends with #how-it-works; section aligned below header", DESK)
c(65, [OPEN, "Click 'Features'", "Click 'FAQ'", "Press Back"], "URL ends with #features", DESK)

PH = "Viewport 390x844 (phone)"
c(66, "Check visibility of the hamburger and the Main nav", "Hamburger visible, Main nav hidden", PH)
c(67, "Inspect the menu button", "aria-expanded='false', name 'Open menu', #mobile-menu not rendered", PH)
c(68, "Tap the menu button", "#mobile-menu visible, aria-expanded='true'", PH)
c(69, "Tap the menu button", "Accessible name changes to 'Close menu'", PH)
c(70, "Open the menu; resolve aria-controls", "aria-controls points at the visible menu element", PH)
c(71, "Open the menu; read its links", "How it works, Features, Courses, FAQ, Get the app", PH)
c(72, "Open the menu; query navigation 'Mobile'", "Navigation landmark 'Mobile' is visible", PH)
c(73, "Tap the menu button twice", "Menu removed; aria-expanded='false'", PH)
c(74, "Open the menu; tap 'Courses'", "Menu closes; URL #courses; Courses heading in viewport", PH)
c(75, "Open the menu; tap 'Get the app'", "Menu closes; URL #download", PH)
c(76, "Open the menu; tap the logo", "Menu closes", PH)
c(77, "At scrollY=0 open the menu", "Header switches from transparent to frosted background", PH)
c(78, "Measure the menu button", "At least 40x40px", PH)
c(79, "Open the menu; measure link heights", "Each link is at least 44px tall", PH)
c(80, "Focus the menu button, press Enter, focus 'FAQ', press Enter", "Menu opens, then closes and URL ends #faq", PH)

c(81, "Read the hero badge", "'Coding practice for Android' is visible")
c(82, "Read the h1 span and its colour", "Text 'not hours.' in rgb(0,139,121)")
c(83, "Read the paragraph after h1", "Mentions bite-sized lesson, timed quiz, real code that runs instantly")
c(84, "Inspect the hero 'Get the app' link", "href='#download'")
c(85, "Inspect the hero 'See how it works' link", "href='#how-it-works'")
c(86, "Click the hero 'Get the app'", "URL #download; Download heading in viewport")
c(87, "Read the hero bullet list", "No laptop needed / No setup or installs / Feedback in seconds")
c(88, "Inspect hero images", "2 images; alt texts describe the home screen and a quiz question")
c(89, "Read loading attribute of hero images", "Both are loading='eager'")
c(90, "Read the floating terminal card", "Shows 'Hello, Python!'")
c(91, "Read the stats description list", "10 languages, 92 lessons, 276 quiz questions, 77 coding exercises")
c(92, ["Compute totals from backend/seed/*.json", OPEN, "Read the stats values"],
  "Stats equal seed totals (languages, lessons, quiz questions, coding exercises)", "backend/seed/*.json")
c(93, "Inspect the stats dl structure", "Each item has exactly one dt and one dd")
c(94, "Inspect decorative glow layers", "All have aria-hidden='true'")
c(95, "Measure hero CTA heights", "Both CTAs are >= 44px tall")
c(96, "Read eyebrow and h2 of #problem", "'The problem' / 'Most people stop learning to code before it clicks.'")
c(97, "Count article cards in #problem", "3 cards")
c(98, "Read problem card titles", "Hours of passive content / Setup before the first line / No feedback loop")
c(99, "Measure card paragraph length", "Each explanation is longer than 60 characters")
c(100, "Look for the closing statement", "'PlayNCode removes all three.' is visible")
c(101, "Read the #features h2", "\"Everything a beginner needs. Nothing they don't.\"")
c(102, "Read all feature card titles", "Seven titles in the documented order")
c(103, "Read list 'Languages you can run'", "Python, Java, C, C++, JavaScript, Kotlin, PHP, SQL")
c(104, "Read list 'Languages you can run'", "HTML and CSS are not listed")
c(105, "Read list 'Account features'", "Sign up, Log in, Reset password, Profile")
c(106, "Find the account card text", "States passwords are stored hashed")
c(107, "Read feature image alt texts", "Coding Practice screen / Learning Path screen")
c(108, "Read feature image loading attributes", "Both lazy")
c(109, "Read colours of the large feature card", "Background rgb(3,42,38); heading white")
c(110, "Inspect icons in every feature card", "Each card has an svg with aria-hidden='true'")
c(111, "Measure feature descriptions", "Each is longer than 30 characters")
c(112, "Set viewport 1280px; read grid columns", "3 columns")
c(113, "Set viewport 390px; read grid columns", "1 column")
c(114, "Search the features text for 'offline'", "No offline claim (FAQ says internet is required)")
c(115, "Read #features background colour", "rgb(247,250,249) (paper)")

HOWO = [OPEN, "Scroll to How it works"]
c(116, HOWO + ["Read the h2"], "'One round. Three steps. A few minutes.'")
c(117, HOWO + ["Inspect tablist and tabs"], "aria-orientation=vertical; 3 tabs labelled Step 1 · Learn / Step 2 · Check / Step 3 · Code")
c(118, HOWO, "Tab 1 aria-selected=true, others false")
c(119, HOWO, "Panel shows 1 image with alt 'Lesson screen…'")
c(120, HOWO + ["Click 'Check'"], "Tab 2 selected; panel shows the quiz screenshot")
c(121, HOWO + ["Click 'Code'"], "Tab 3 selected; panel shows 2 images (coding and success)")
c(122, HOWO + ["Click 'Code' then 'Learn'"], "Panel shows the lesson screenshot again")
c(123, HOWO + ["Read max-height of each tab description"], "Only the selected tab's description is expanded")
c(124, HOWO + ["Read step titles"], "Read one focused idea / Answer three timed questions / Fix a real program")
c(125, HOWO + ["Click 'Check'"], "Panel aria-labelledby changes from step-tab-0 to step-tab-1")
c(126, HOWO + ["Read aria-controls of each tab"], "All equal 'step-panel'")
c(127, HOWO + ["Click 'Check'; read tabindex values"], "-1, 0, -1")
c(128, HOWO + ["Focus tab 1; press ArrowDown"], "Tab 2 becomes selected")
c(129, HOWO + ["Focus tab 1; press ArrowUp"], "Tab 3 becomes selected (wrap-around)")
c(130, HOWO + ["Focus tab 1; ArrowRight", "Focus tab 2; ArrowLeft"], "Selection moves forward then back like Down/Up")
c(131, HOWO + ["Focus tab 1; press ArrowDown"], "Tab 2 is selected AND has keyboard focus (WAI-ARIA tabs pattern)")
c(132, HOWO + ["Focus tab 1; press ArrowDown twice"], "Tab 3 is selected")
c(133, HOWO + ["Focus tab 1; press ArrowDown"], "Page scroll position changes by less than 5px")
c(134, HOWO + ["Read loading/width/height of panel images"], "loading=lazy, width=600, height=1227")
c(135, HOWO + ["Focus tab 3, press Enter", "Focus tab 2, press Space"], "Tab 3 then tab 2 become selected")

COURSES = [("python", "Python"), ("java", "Java"), ("c", "C"), ("cpp", "C++"), ("javascript", "JavaScript"),
           ("kotlin", "Kotlin"), ("php", "PHP"), ("sql", "SQL"), ("html", "HTML"), ("css", "CSS")]
for k, (cid, name) in enumerate(COURSES):
    b = 136 + 5 * k
    seedf = f"backend/seed/{cid}.json"
    pre = [OPEN, "Scroll to the Courses section"]
    c(b, pre + [f"Read the '{name}' tab label"], f"Tab shows '{name}' and '<N> lessons' where N = number of lessons in {seedf}", seedf)
    c(b + 1, pre + [f"Click the '{name}' tab"],
      f"Panel heading '{name}' with its tagline; exactly one tab aria-selected; panel aria-labelledby=course-tab-{cid}", seedf)
    c(b + 2, pre + [f"Click the '{name}' tab", "Read every lesson title and number"],
      f"Lesson titles equal the titles in {seedf}, same order, numbered 01..N", seedf)
    c(b + 3, pre + [f"Click the '{name}' tab", "Read every lesson description"], f"Descriptions equal those in {seedf}", seedf)
    c(b + 4, pre + [f"Click the '{name}' tab", "Read the badges"],
      f"'N lessons', '<quiz count> quiz questions' from {seedf}; 'Runnable code' shown only if the seed has coding exercises", seedf)

CO = [OPEN, "Scroll to the Courses section"]
c(186, CO + ["Read the tab ids"], "10 tabs: python, java, c, cpp, javascript, kotlin, php, sql, html, css")
c(187, CO, "Python tab selected and panel heading 'Python'")
c(188, CO + ["Sum the lesson counts of all tabs"], "Sum equals the hero lesson stat (92)")
c(189, CO + ["Select every course; compare quiz badge with lesson count"], "Quiz badge = lessons x 3 for every course")
c(190, CO + ["Select every course; check the 'Runnable code' badge"], "Only HTML and CSS lack the badge")
c(191, CO + ["Select Java", "Select CSS"], "Lesson count equals Java's then CSS's seed count")
c(192, CO + ["Focus the Kotlin tab; press Enter"], "Kotlin becomes selected")
c(193, CO + ["Read aria-controls of all tabs"], "All equal 'course-panel'")
c(194, CO + ["Inspect language monogram spans"], "All have aria-hidden='true'")
c(195, CO + ["Inspect the lesson list element"], "Exactly one <ol>")

TR = [OPEN, "Scroll to 'Take a quick round'"]
c(196, TR, "Progress reads 'Question 1 of 3'")
c(197, TR, "Question 'Which function shows text on the screen?' with options print(), show(), echo(), write() labelled A-D")
c(198, TR, "Header reads 'Python · Introduction to Python'")
c(199, TR, "Feedback bar says 'Choose an answer'; no Next button")
c(200, TR + ["Choose print()"], "Feedback 'Nice! That's the correct answer.'", "Answer: print()")
c(201, TR + ["Choose show()"], "Feedback 'Oops! Correct: print()'", "Answer: show()")
c(202, TR + ["Answer Q1 and press Next", "Choose //"], "Feedback 'Nice! That's the correct answer.'", "Answer: //")
c(203, TR + ["Answer Q1 and press Next", "Choose #"], "Feedback 'Oops! Correct: //'", "Answer: #")
c(204, TR + ["Answer Q1, Q2 with Next", "Choose *"], "Feedback 'Nice! That's the correct answer.'", "Answer: *")
c(205, TR + ["Answer Q1, Q2 with Next", "Choose %"], "Feedback 'Oops! Correct: *'", "Answer: %")
c(206, TR + ["Choose any option"], "All four options are disabled")
c(207, TR + ["Choose option D"], "aria-pressed is false,false,false,true")
c(208, TR + ["Choose a wrong option (B)"], "Correct option gets green style, chosen wrong option red style")
c(209, TR + ["Choose an answer"], "Progress bar width goes from 0% to 33.3%")
c(210, TR + ["Answer Q1; press Next"], "'Question 2 of 3' and 'Choose an answer'")
c(211, TR + ["Answer Q1, Q2", "Answer Q3"], "Button reads 'See result'")
c(212, TR + ["Answer all three correctly"], "Score '3/3' and 'Perfect round!'", "print(), //, *")
c(213, TR + ["Answer all three incorrectly"], "Score '0/3' and 'Round complete'", "show(), --, &")
c(214, TR + ["Right, wrong, right"], "Score '2/3'")
c(215, TR + ["Finish the round", "Click 'Try again'", "Answer all wrong"], "Restarts at Question 1; new score 0/3 (score was reset)")
c(216, TR + ["Finish the round"], "'Get the app' links to #download")
c(217, TR, "Quiz card has aria-live='polite'")
c(218, ["Load backend/seed/python.json, javascript.json, sql.json", "Find each sample question"],
  "Lesson, options and correct letter of all three questions match the seed", "backend/seed/*.json")
c(219, TR + ["Use only focus + Enter to answer and advance three times"], "Score 3/3 reached without the mouse")
c(220, TR, "Mascot image has alt=''")

c(221, "Read node titles in #technology", "Android app, REST API, Code runner, AI assistant")
c(222, "Read the facts list", "69 automated API checks, bcrypt password hashing, 100% parameterised SQL")
c(223, "Read the Android app node", "Mentions Android 7.0")

FQ = [OPEN, "Scroll to FAQ"]
c(224, FQ, "Seven questions in the documented order")
c(225, FQ, "No <details> is open; answers hidden")
c(226, FQ + ["Click 'Who is PlayNCode for?'"], "Item open; answer visible and mentions 'Complete beginners'")
c(227, FQ + ["Click question 2 twice"], "Answer shown then hidden")
c(228, FQ + ["Open question 3 and question 6"], "Both answers visible simultaneously")
c(229, FQ + ["Focus question 4 summary; press Enter then Space"], "Answer opens then closes")
c(230, FQ + ["Open question 5"], "Plus icon computed rotate = 45deg")
c(231, FQ + ["Open 'Which languages can I learn?'"], "Lists the 10 languages and '92 lessons in total'")
c(232, FQ + ["Open 'Does it work offline?'"], "States an internet connection is needed")
c(233, FQ + ["Open 'Which phones are supported?'"], "'Android 7.0 or newer'; Download shows 'Android 7.0+'")

c(234, "Read the #download h2", "'Start your first round today.'")
c(235, "Inspect 'Get it for Android'", "href = https://github.com/pavithra2026/playncode (site.downloadUrl)")
c(236, "Inspect 'Get it for Android'", "target=_blank and rel='noopener noreferrer'")
c(237, [OPEN, "Stub github.com responses", "Click 'Get it for Android'"],
  "A new page opens on the repository URL with window.opener = null; original page stays")
c(238, "Read #download text", "Contains 'Ten languages, 92 lessons and real code'")
c(239, "Read the footer", "Logo visible and tagline present")
c(240, "Read the copyright line", "'© <current year> PlayNCode. All rights reserved.'")
c(241, "Inspect footer 'Source code'", "href = repository URL, target=_blank, rel contains noopener")
c(242, "Read footer h2s", "Product, Resources")
c(243, "Find footer note", "'Made for curious learners.' visible")
c(244, "Hover footer 'FAQ'", "Colour changes (skipped on touch devices)")
c(245, "Inspect every a[href^=http]", "All have target=_blank and rel containing noopener")

c(246, "Check every img for an alt attribute", "No img without alt")
c(247, "Read alt of non-decorative images", "Every non-empty alt is at least 15 characters")
c(248, [OPEN, "Scroll through the page", "Wait for network idle"], "Every img is complete with naturalWidth > 0")
c(249, "Read width/height attributes of every img", "All images declare both")
c(250, "Find images more than 1.5 viewports below the fold", "All of them are loading='lazy'")
c(251, "Before scrolling, list loaded resources", "mascot-progress (Download section) has not been fetched")
c(252, "Read img src extensions", "All end with .webp")
c(253, "Download each image", "Each is <= 100 KB")
c(254, "Read alt of mascot images", "At least 3 mascots, all alt=''")
c(255, [OPEN, "Scroll through the page", "Compare rendered and natural aspect ratios"], "Ratios differ by <= 0.03")

for n, w in zip(range(256, 265), [320, 360, 375, 414, 768, 1024, 1280, 1440, 1920]):
    c(n, [f"Set viewport width {w}px", OPEN, "Scroll to the bottom",
          "Compare scrollWidth with clientWidth; scan for elements beyond the right edge"],
      "No horizontal scrollbar and no element overflows the viewport"
      + ("; content container centred, max 1152px" if w == 1920 else ""), f"Viewport width {w}px")
c(265, ["Set viewport 390px", OPEN, "Read stats grid columns", "Resize to 800px"], "2 columns, then 4 columns")
c(266, ["Set viewport 390px", OPEN, "Read course tablist columns at 390, 768, 1280px"], "2, 5 and 1 columns")
c(267, ["Set viewport 320px", OPEN, "Measure hero image left/right"], "Images stay within the viewport (12px tolerance for rotation)")
c(268, ["Set viewport 390px then 1280px", OPEN, "Read problem grid columns"], "1 column then 3 columns")
c(269, ["Set viewport 740x360", OPEN], "No horizontal overflow; menu button visible")
c(270, ["Set viewport 390, 700, 1280px", OPEN, "Read #technology ol columns"], "1, 2 and 4 columns")

AX = "axe-core via @axe-core/playwright; tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa"
c(271, [OPEN, "Run axe on the whole page"], "No violations of impact serious or critical", AX)
c(272, [OPEN, "Run axe on #top and #problem"], "No serious/critical violations", AX)
c(273, [OPEN, "Select each step 1-3 and run axe on #how-it-works"], "No serious/critical violations in any state", AX)
c(274, [OPEN, "Run axe on #features and #courses"], "No serious/critical violations", AX)
c(275, [OPEN, "Run axe on #try initially, after answering, and on the result screen"], "No serious/critical violations", AX)
c(276, [OPEN, "Open the first FAQ item", "Run axe on #technology, #faq, #download, footer"], "No serious/critical violations", AX)
c(277, ["Set viewport 390px", OPEN, "Open the mobile menu", "Run axe on header"], "No serious/critical violations", AX)
c(278, ["Set viewport 1280px", OPEN, "Press Tab 7 times recording the focused element"],
  "Skip to content, PlayNCode home, How it works, Features, Courses, FAQ, Get the app")
c(279, ["Set viewport 1280px", OPEN, "Press Tab twice"], "Focused element has a solid 2px rgb(0,139,121) outline")
c(280, ["Emulate prefers-reduced-motion: reduce", OPEN], "scroll-behavior auto; floating card animation runs once with ~0 duration")
c(281, "Read aria-label of every nav", "All navs labelled and labels unique")
c(282, "Measure each visible button and read its name", "Every button has a name and is >= 24x24px (WCAG 2.5.8)")

c(283, ["Record every request", OPEN, "Scroll to bottom; wait for network idle"],
  "All requests go to the site's own origin (no CDNs, trackers or font services)")
c(284, [OPEN, "Download the HTML and every JS/CSS resource",
        "Scan for AWS/Google/GitHub/OpenAI keys, private keys, JWTs, passwords, DB URLs"], "No secret pattern found")
c(285, ["Instrument window.eval and window.Function before load", OPEN, "Switch a course tab and answer a quiz question"],
  "No eval/Function calls recorded")
c(286, ["Fetch raw HTML of '/'", OPEN, "List on* attributes in the DOM"],
  "No inline <script> without src; no inline event-handler attributes")
c(287, ["Build the site", "List website/dist/assets"], "No .map files and no sourceMappingURL comments")
c(288, [OPEN, "Answer a quiz question", "Inspect forms/inputs, cookies, localStorage, sessionStorage"],
  "No inputs, no cookies, empty storage")
c(289, ["Deploy the site to the production host", "Run: curl -sI https://<production-host>/", "Inspect response headers"],
  "Content-Security-Policy, X-Content-Type-Options: nosniff, frame-ancestors/X-Frame-Options and Strict-Transport-Security are present",
  "Production URL (not yet published)")

c(290, "Read the PerformanceNavigationTiming entry", "domContentLoadedEventEnd < 2000ms and loadEventEnd < 3000ms (localhost)")
c(291, "Observe largest-contentful-paint entries for 1.5s", "LCP > 0 and < 2500ms (WebKit skipped: API not available)")
c(292, [OPEN, "Observe layout-shift entries while scrolling the page"], "CLS < 0.1 (Chromium only)")
c(293, "List loaded JS resources and download them", "Exactly one JS chunk, <= 350 KB uncompressed")
c(294, [OPEN, "Wait for network idle", "Sum the sizes of all loaded resources"], "Total < 1.5 MB")

c(295, ["Open '/this-page-does-not-exist'"], "HTTP 200 and the home page renders (SPA fallback; site has no 404 page)")
c(296, ["Create a browser context with JavaScript disabled", OPEN], "Title and meta description present; #root is empty")
c(297, ["Create a browser context with JavaScript disabled", OPEN, "Read the visible body text"],
  "A <noscript> message explains that JavaScript is required (visible text is not empty)")

c(298, ["Enable NVDA (Windows) or TalkBack (Android)", OPEN, "Navigate by landmarks and headings",
        "Operate the How it works tabs, Courses tabs and the sample quiz"],
  "All content is announced in a logical order; tab selection and quiz feedback are announced",
  "NVDA 2024+ with Chrome; TalkBack with Chrome for Android")
c(299, ["Share the production URL in WhatsApp, LinkedIn and X", "Inspect the generated link previews"],
  "Preview shows the title, description and the PlayNCode icon", "Production URL (not yet published)")
c(300, ["Open the site on a real Android phone (Chrome, Samsung Internet) and an iPhone (Safari)",
        "Scroll every section, open the menu, play the sample round"],
  "Visual design matches the brand (teal, fonts, phone mock-ups); no visual glitches; interactions feel smooth", "Real devices")

MANUAL = {
    289: ("Manual", "Production host sends security headers (CSP, X-Content-Type-Options, frame-ancestors, HSTS)",
          "Hosting headers are configured on the production host, which is not part of this repository; vite preview sends none."),
    298: ("Manual", "Screen-reader walkthrough of the whole page (NVDA and TalkBack)",
          "Speech output cannot be asserted by Playwright; axe and ARIA checks cover the markup side (WEB-271..282)."),
    299: ("Not Automatable", "Social link previews render the Open Graph title, description and icon",
          "Requires third-party social networks to fetch a public URL; the site is not deployed yet."),
    300: ("Manual", "Visual review on real Android and iOS devices",
          "Subjective visual review on physical devices; emulated engines are covered by the Playwright projects."),
}

WEBKIT_TAB = "WebKit skipped by design (Safari does not Tab to links by default)."
HOVER = "Skipped on touch-emulated projects (mobile, tablet): hover styles apply only with (hover: hover)."
REMARKS = {
    131: "Fails: defect DEF-WEB-001 (testing/documentation/DEFECTS-website.md) - focus stays on the previously selected tab.",
    132: "Fails: defect DEF-WEB-001 - the second ArrowDown is handled by the old tab, so selection stays on step 2.",
    297: "Fails: defect DEF-WEB-002 - index.html has no <noscript> fallback; the page is blank without JavaScript.",
    295: "Observation OBS-WEB-001: vite preview answers every unknown path (even missing /assets/*.js) with index.html and HTTP 200.",
    13: "Fails: defect DEF-WEB-003 - content is rendered client-side, so the browser's initial jump to #faq finds no target and the page stays at the top.",
    256: "Fails: defect DEF-WEB-004 - the 2-column Courses tablist is 8px wider than a 320px viewport (horizontal scroll).",
    271: "Fails: defects DEF-WEB-005 (white on #008B79 buttons, 4.22:1) and DEF-WEB-006 (course monograms, 2.24-4.46:1).",
    274: "Fails: defect DEF-WEB-006 - course monogram colour contrast.",
    275: "Fails: defect DEF-WEB-005 - result-screen 'Get the app' button contrast 4.22:1.",
    277: "Fails: defect DEF-WEB-005 - mobile menu 'Get the app' button contrast 4.22:1.",
    53: WEBKIT_TAB, 278: WEBKIT_TAB, 279: WEBKIT_TAB, 52: HOVER, 244: HOVER,
    285: "Executed on Chromium only (engine-independent instrumentation).",
    291: "WebKit skipped: no largest-contentful-paint API.",
    292: "Chromium only: layout-shift API.",
    251: "WebKit skipped: different lazy-load thresholds.",
}

PRECOND = "Site built (npm --prefix website run build) and served by vite preview on http://localhost:4173"


def main():
    cases = []
    for n in range(1, 301):
        module, ttype = module_type(n)
        pr, sv = classify(n)
        steps, expected, data = D[n]
        if n in MANUAL:
            status, scenario, remarks = MANUAL[n]
            ref = ""
            pre = ("Production deployment available" if n in (289, 299)
                   else "Site served locally or deployed; real device / assistive technology available")
            if n in titles:
                raise SystemExit(f"WEB-{n:03d} is manual but has an automated test")
        else:
            if n not in titles:
                raise SystemExit(f"WEB-{n:03d}: no test title found in specs")
            file, title = titles[n]
            status = "Automated"
            scenario = title.split("] ", 1)[1]
            ref, remarks = f"{file}#{title}", REMARKS.get(n, "")
            pre = PRECOND
        cases.append({
            "id": f"WEB-{n:03d}", "platform": "Website", "module": module, "testing_type": ttype,
            "scenario": scenario, "preconditions": pre, "steps": steps, "test_data": data,
            "expected": expected, "priority": pr, "severity": sv, "automation_status": status,
            "automation_ref": ref, "remarks": remarks,
        })
    extra = sorted(set(titles) - set(range(1, 301)))
    if extra:
        raise SystemExit(f"unexpected test ids: {extra}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(cases, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    auto = sum(c["automation_status"] == "Automated" for c in cases)
    print(f"wrote {OUT.relative_to(ROOT).as_posix()}: {len(cases)} cases, {auto} automated, {len(cases) - auto} manual/not automatable")


if __name__ == "__main__":
    main()
