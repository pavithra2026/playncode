"""Build Complete_Software_Testing_Suite.xlsx from the four test-case catalogs.

  python testing/test-cases/generate_workbook.py            -> plan workbook, every case "Not Executed"
  python testing/test-cases/generate_workbook.py --results  -> also writes ..._Results.xlsx with statuses
                                                              taken ONLY from real JUnit reports

Five worksheets: Mobile, Website, Security, Load & Performance (300 cases each) and a formula-driven
Summary Dashboard. Results are matched by the case ID that every automated test carries in its name
(MOB_001 / [WEB-001] / SEC-001 / PERF-001). Anything without a JUnit result stays "Not Executed".
"""
import argparse
import datetime as dt
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from collections import OrderedDict
from pathlib import Path

from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference
from openpyxl.chart.data_source import AxDataSource, NumData, NumVal, StrData, StrRef, StrVal
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.drawing.line import LineProperties
from openpyxl.formatting.rule import CellIsRule, DataBarRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CATALOG = HERE / "catalog"

SHEETS = OrderedDict([
    ("mobile", ("Mobile Application Testing", "MOB")),
    ("website", ("Website Testing", "WEB")),
    ("security", ("Security Testing", "SEC")),
    ("performance", ("Load and Performance Testing", "PERF")),
])
HEADERS = ["Test Case ID", "Platform", "Module", "Testing Type", "Test Scenario", "Preconditions",
           "Test Steps", "Test Data", "Expected Result", "Actual Result", "Execution Status", "Priority",
           "Severity", "Automation Status", "Evidence Reference", "Remarks"]
WIDTHS = [12, 13, 20, 18, 44, 30, 50, 28, 44, 34, 16, 10, 11, 16, 34, 40]
STATUSES = ["Not Executed", "Passed", "Failed", "Blocked", "Skipped"]
PRIORITIES = ["High", "Medium", "Low"]
SEVERITIES = ["Critical", "Major", "Minor", "Trivial"]
AUTOMATION = ["Automated", "Manual", "Not Automatable"]

TEAL, TEAL_DARK, MINT, INK = "008B79", "036F62", "EFFBF8", "0B1220"
THIN = Side(style="thin", color="D5DEDB")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
HEAD_FONT = Font(bold=True, color="FFFFFF", name="Calibri", size=11)
HEAD_FILL = PatternFill("solid", fgColor=TEAL)
WRAP_TOP = Alignment(wrap_text=True, vertical="top")
CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)
LAST = 301  # header + 300 rows


def fill(hex_):
    return PatternFill("solid", fgColor=hex_)


# ------------------------------------------------------------------ results from JUnit
ID_RE = re.compile(r"(?<![A-Za-z0-9])(MOB|WEB|SEC|PERF)[-_](\d{3})(?!\d)")


def collect_results(base=ROOT / "testing"):
    """Return {case_id: (status, actual, evidence)} from every JUnit XML under <base>/*/reports.

    When the same test ran again (same suite, class and name), only its newest run counts; a run that
    skipped it does not replace a real result. A case covered by several tests or browsers gets the worst outcome.
    """
    results = {}
    runs = {}  # test -> (skipped?, time, ids, status, actual, evidence)
    rank = {"Failed": 3, "Blocked": 2, "Passed": 1, "Skipped": 0}
    skip_dirs = {"junit-incomplete", "raw", "test-results", "node_modules"}
    for xml in sorted(base.glob("*/reports/**/*.xml")):
        if skip_dirs & set(xml.parts):
            continue  # aborted runs / raw scanner output are not test verdicts
        try:
            tree = ET.parse(xml)  # nosemgrep: use-defused-xml-parse -- parses our own locally generated JUnit reports, not untrusted input
        except ET.ParseError:
            continue
        suites = [s.get("timestamp", "") for s in tree.iter("testsuite")]
        when = max(suites, default="")[:19]
        for n, tc in enumerate(tree.iter("testcase")):
            name = f"{tc.get('classname', '')} {tc.get('name', '')}"
            ids = {f"{m.group(1)}-{m.group(2)}" for m in ID_RE.finditer(name)}
            if not ids:
                continue
            failure = tc.find("failure")
            if failure is None:
                failure = tc.find("error")
            skipped = tc.find("skipped")
            if failure is not None:
                status = "Failed"
                msg = (failure.get("message") or failure.text or "Failed").strip().splitlines()[0]
                actual = sanitize(msg)[:300]
            elif skipped is not None:
                status = "Skipped"
                actual = sanitize((skipped.get("message") or "Skipped by the test runner").strip())[:300]
            else:
                status = "Passed"
                actual = "Behaved as expected (automated run)"
            evidence = f"testing/{xml.relative_to(base).as_posix()} :: {tc.get('name', '')[:120]}"
            # phone tests, and the web vitals alone, are run again in separate report files; the rest is overwritten by a new run
            key = name if "mobile" in xml.parts or "17-web-vitals" in name else (xml, n)
            run = (status != "Skipped", when, ids, status, actual, evidence)
            if key not in runs or run[:2] > runs[key][:2]:
                runs[key] = run
    for _, _, ids, status, actual, evidence in runs.values():
        for cid in ids:
            prev = results.get(cid)
            if prev is None or rank[status] > rank[prev[0]]:
                results[cid] = (status, actual, evidence)
    return results


SECRET_RE = re.compile(r"(?i)(secret|password|passwd|api[_-]?key|token|authorization)\s*[:=]\s*\S+")


def sanitize(text):
    text = SECRET_RE.sub(lambda m: m.group(1) + "=<redacted>", text)
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", text)


# ------------------------------------------------------------------ sheets
def load(area):
    cases = json.loads((CATALOG / f"{area}.json").read_text(encoding="utf-8"))
    if len(cases) != 300:
        sys.exit(f"{area}.json has {len(cases)} cases; run validate_catalog.py first")
    return cases


def write_case_sheet(ws, cases, results):
    ws.append(HEADERS)
    for col, w in enumerate(WIDTHS, 1):
        ws.column_dimensions[get_column_letter(col)].width = w
    for c in ws[1]:
        c.font, c.fill, c.alignment, c.border = HEAD_FONT, HEAD_FILL, CENTER, BORDER
    ws.row_dimensions[1].height = 32

    for case in cases:
        status, actual, evidence = results.get(case["id"], ("Not Executed", "", ""))
        remarks = case.get("remarks", "").strip()
        if case["automation_status"] == "Automated" and case.get("automation_ref"):
            remarks = (remarks + "\n" if remarks else "") + f"Automated by: {case['automation_ref']}"
        steps = "\n".join(f"{i}. {s}" for i, s in enumerate(case["steps"], 1))
        ws.append([case["id"], case["platform"], case["module"], case["testing_type"], case["scenario"],
                   case["preconditions"], steps, case["test_data"], case["expected"], actual, status,
                   case["priority"], case["severity"], case["automation_status"], evidence, remarks])

    for row in ws.iter_rows(min_row=2, max_row=ws.max_row):
        for c in row:
            c.alignment, c.border = WRAP_TOP, BORDER
        for idx in (0, 10, 11, 12, 13):
            row[idx].alignment = Alignment(horizontal="center", vertical="top", wrap_text=True)
        row[0].font = Font(bold=True, color=TEAL_DARK)

    ws.freeze_panes = "B2"
    ws.auto_filter.ref = f"A1:P{ws.max_row}"
    ws.sheet_view.zoomScale = 90

    for col, values in (("K", STATUSES), ("L", PRIORITIES), ("M", SEVERITIES), ("N", AUTOMATION)):
        dv = DataValidation(type="list", formula1='"' + ",".join(values) + '"', allow_blank=False,
                            showErrorMessage=True, errorTitle="Invalid value",
                            error="Choose a value from the list.")
        ws.add_data_validation(dv)
        dv.add(f"{col}2:{col}{LAST}")

    status_colors = {"Passed": ("D1FAE5", "065F46"), "Failed": ("FEE2E2", "991B1B"),
                     "Blocked": ("FEF3C7", "92400E"), "Skipped": ("E5E7EB", "374151"),
                     "Not Executed": ("F1F5F9", "475569")}
    for value, (bg, fg) in status_colors.items():
        ws.conditional_formatting.add(f"K2:K{LAST}", CellIsRule(operator="equal", formula=[f'"{value}"'],
                                      fill=fill(bg), font=Font(bold=True, color=fg)))
    for value, (bg, fg) in {"High": ("FEE2E2", "991B1B"), "Medium": ("FEF3C7", "92400E"),
                            "Low": ("DCFCE7", "166534")}.items():
        ws.conditional_formatting.add(f"L2:L{LAST}", CellIsRule(operator="equal", formula=[f'"{value}"'],
                                      fill=fill(bg), font=Font(color=fg)))
    for value, (bg, fg) in {"Critical": ("7F1D1D", "FFFFFF"), "Major": ("FCA5A5", "7F1D1D"),
                            "Minor": ("FDE68A", "78350F"), "Trivial": ("E5E7EB", "374151")}.items():
        ws.conditional_formatting.add(f"M2:M{LAST}", CellIsRule(operator="equal", formula=[f'"{value}"'],
                                      fill=fill(bg), font=Font(bold=True, color=fg)))
    ws.conditional_formatting.add(f"N2:N{LAST}", CellIsRule(operator="equal", formula=['"Automated"'],
                                  font=Font(bold=True, color=TEAL_DARK)))


def write_dashboard(ws, sheet_titles, cases_by_area, mode):
    ws.sheet_view.showGridLines = False
    widths = [30, 12, 12, 12, 12, 12, 14, 12, 14, 14, 14]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w

    ws["A1"] = "PlayNCode – Complete Software Testing Suite"
    ws["A1"].font = Font(bold=True, size=18, color=INK)
    ws["A2"] = (f"Generated {dt.datetime.now():%Y-%m-%d %H:%M} · "
                + ("Statuses from real automated runs (JUnit reports); everything else Not Executed"
                   if mode == "results" else "Test plan: all cases Not Executed until run"))
    ws["A2"].font = Font(italic=True, color="64748B")
    ws["A3"] = "All figures below are Excel formulas over the four test sheets: edit a status there and the dashboard updates."
    ws["A3"].font = Font(color="64748B", size=9)

    # ---- overall status table
    r0 = 5
    head = ["Category", "Total", "Executed", "Passed", "Failed", "Blocked", "Not Executed", "Skipped",
            "Pass %", "Progress %", "Automated"]
    ws.append([])  # row 4 spacer
    for i, h in enumerate(head, 1):
        c = ws.cell(row=r0, column=i, value=h)
        c.font, c.fill, c.alignment, c.border = HEAD_FONT, HEAD_FILL, CENTER, BORDER
    for k, title in enumerate(sheet_titles):
        r = r0 + 1 + k
        q = f"'{title}'"
        ws.cell(row=r, column=1, value=title)
        ws.cell(row=r, column=2, value=f"=COUNTA({q}!A2:A{LAST})")
        ws.cell(row=r, column=3, value=f"=B{r}-G{r}")
        for col, status in ((4, "Passed"), (5, "Failed"), (6, "Blocked"), (7, "Not Executed"), (8, "Skipped")):
            ws.cell(row=r, column=col, value=f'=COUNTIF({q}!K2:K{LAST},"{status}")')
        ws.cell(row=r, column=9, value=f"=IF(C{r}=0,0,D{r}/C{r})")
        ws.cell(row=r, column=10, value=f"=IF(B{r}=0,0,C{r}/B{r})")
        ws.cell(row=r, column=11, value=f'=COUNTIF({q}!N2:N{LAST},"Automated")')
    rt = r0 + 1 + len(sheet_titles)
    ws.cell(row=rt, column=1, value="TOTAL")
    for col in range(2, 9):
        L = get_column_letter(col)
        ws.cell(row=rt, column=col, value=f"=SUM({L}{r0 + 1}:{L}{rt - 1})")
    ws.cell(row=rt, column=9, value=f"=IF(C{rt}=0,0,D{rt}/C{rt})")
    ws.cell(row=rt, column=10, value=f"=IF(B{rt}=0,0,C{rt}/B{rt})")
    ws.cell(row=rt, column=11, value=f"=SUM(K{r0 + 1}:K{rt - 1})")
    for r in range(r0 + 1, rt + 1):
        for col in range(1, 12):
            c = ws.cell(row=r, column=col)
            c.border = BORDER
            c.alignment = Alignment(horizontal="left" if col == 1 else "center", vertical="center")
            if col in (9, 10):
                c.number_format = "0.0%"
        if r == rt:
            for col in range(1, 12):
                ws.cell(row=r, column=col).font = Font(bold=True)
                ws.cell(row=r, column=col).fill = fill(MINT)
    ws.conditional_formatting.add(f"J{r0 + 1}:J{rt}", DataBarRule(start_type="num", start_value=0, end_type="num",
                                                                  end_value=1, color=TEAL))
    ws.conditional_formatting.add(f"I{r0 + 1}:I{rt}", DataBarRule(start_type="num", start_value=0, end_type="num",
                                                                  end_value=1, color="22C55E"))
    ws.conditional_formatting.add(f"E{r0 + 1}:E{rt}", CellIsRule(operator="greaterThan", formula=["0"],
                                  font=Font(bold=True, color="B91C1C")))

    # headline KPIs
    kr = rt + 2
    kpis = [("Total test cases", f"=B{rt}", "0"), ("Executed", f"=C{rt}", "0"),
            ("Pass rate (of executed)", f"=I{rt}", "0.0%"), ("Execution progress", f"=J{rt}", "0.0%"),
            ("Automated cases", f"=K{rt}", "0")]
    for i, (label, formula, fmt) in enumerate(kpis):
        col = 1 + i * 2
        lab = ws.cell(row=kr, column=col, value=label)
        val = ws.cell(row=kr + 1, column=col, value=formula)
        lab.font = Font(color="64748B", size=9, bold=True)
        val.font = Font(bold=True, size=20, color=TEAL_DARK)
        val.number_format = fmt
        val.alignment = Alignment(horizontal="left")

    # chart: status per category
    chart = BarChart()
    chart.type, chart.grouping, chart.overlap = "bar", "stacked", 100
    chart.title = "Execution status by category"
    chart.height, chart.width = 7.5, 22
    chart.title.overlay = False
    chart.legend.position = "b"
    chart.x_axis.delete = chart.y_axis.delete = False  # openpyxl hides both axes (and the names) by default
    chart.x_axis.scaling.orientation = "maxMin"  # same order as the table above
    chart.y_axis.scaling.min, chart.y_axis.scaling.max = 0, 300
    chart.y_axis.majorGridlines.spPr = GraphicalProperties(ln=LineProperties(solidFill="E2E8F0"))
    data = Reference(ws, min_col=4, max_col=8, min_row=r0, max_row=rt - 1)
    cats = Reference(ws, min_col=1, min_row=r0 + 1, max_row=rt - 1)
    chart.add_data(data, titles_from_data=True)
    chart.set_categories(cats)
    colors = ["22C55E", "EF4444", "F59E0B", "94A3B8", "CBD5E1"]
    for s, colr in zip(chart.series, colors):
        s.graphicalProperties.solidFill = colr
        s.graphicalProperties.line.solidFill = colr
    ws.add_chart(chart, f"A{kr + 3}")

    # ---- category-wise breakdown tables (formula-driven)
    r = kr + 20
    for (area, (title, _)) in SHEETS.items():
        q = f"'{title}'"
        cases = cases_by_area[area]
        ws.cell(row=r, column=1, value=f"{title} – breakdown").font = Font(bold=True, size=13, color=INK)
        r += 1
        for i, h in enumerate(["Group", "Total", "Passed", "Failed", "Blocked", "Not Executed", "Pass %",
                               "Automated"], 1):
            c = ws.cell(row=r, column=i, value=h)
            c.font, c.fill, c.alignment, c.border = HEAD_FONT, fill(TEAL_DARK), CENTER, BORDER
        r += 1
        groups = [("Module", "C", sorted({c["module"] for c in cases})),
                  ("Priority", "L", PRIORITIES),
                  ("Severity", "M", SEVERITIES),
                  ("Testing type", "D", sorted({c["testing_type"] for c in cases}))]
        for gname, col, values in groups:
            ws.cell(row=r, column=1, value=gname).font = Font(bold=True, italic=True, color="64748B")
            r += 1
            for v in values:
                rng = f"{q}!{col}2:{col}{LAST}"
                vv = v.replace('"', '""')
                ws.cell(row=r, column=1, value=f"  {v}")
                ws.cell(row=r, column=2, value=f'=COUNTIF({rng},"{vv}")')
                for cc, st in ((3, "Passed"), (4, "Failed"), (5, "Blocked"), (6, "Not Executed")):
                    ws.cell(row=r, column=cc, value=f'=COUNTIFS({rng},"{vv}",{q}!K2:K{LAST},"{st}")')
                ws.cell(row=r, column=7, value=f"=IF((B{r}-F{r})=0,0,C{r}/(B{r}-F{r}))").number_format = "0%"
                ws.cell(row=r, column=8, value=f'=COUNTIFS({rng},"{vv}",{q}!N2:N{LAST},"Automated")')
                for cc in range(1, 9):
                    ws.cell(row=r, column=cc).border = BORDER
                    if cc > 1:
                        ws.cell(row=r, column=cc).alignment = Alignment(horizontal="center")
                r += 1
        r += 2
    ws.freeze_panes = "A5"


REF = r"(?:'([^']+)'!)?([A-Z]+)(\d+)"
RANGE_RE = re.compile(REF + r":([A-Z]+)(\d+)")


def dashboard_values(wb, ws):
    """Calculate every dashboard formula: {cell: number}.

    openpyxl saves formulas without their answers, so Excel Protected View, previews and phone viewers
    would show an empty dashboard. Only the few formula shapes used by write_dashboard are supported;
    anything else raises, so a new formula can never be saved with a wrong or missing answer.
    """
    done = {}

    def column(ref):
        sheet, col, first, col2, last = RANGE_RE.fullmatch(ref).groups()
        assert col == col2, ref
        src = wb[sheet] if sheet else ws
        return [value(f"{col}{r}") if src is ws else src[f"{col}{r}"].value
                for r in range(int(first), int(last) + 1)]

    def value(ref):
        if ref not in done:
            v = ws[ref].value
            done[ref] = calc(v[1:]) if isinstance(v, str) and v.startswith("=") else v
        return done[ref]

    def calc(f):
        m = re.fullmatch(r"(COUNTA|SUM)\((.+)\)", f)
        if m:
            cells = [v for v in column(m.group(2)) if v is not None]
            return len(cells) if m.group(1) == "COUNTA" else sum(cells)
        if re.match(r"COUNTIFS?\(", f):
            pairs = re.findall(r"('[^']+'![A-Z]+\d+:[A-Z]+\d+),\"((?:[^\"]|\"\")*)\"", f)
            cols = [(column(rng), want.replace('""', '"').lower()) for rng, want in pairs]
            return sum(all(str(c[i]).lower() == want for c, want in cols) for i in range(len(cols[0][0])))
        m = re.fullmatch(r"IF\((.+)=0,0,([A-Z]+\d+)/(.+)\)", f)
        if m and m.group(1) == m.group(3):
            below = calc(m.group(1).strip("()"))
            return value(m.group(2)) / below if below else 0
        m = re.fullmatch(r"([A-Z]+\d+)(?:-([A-Z]+\d+))?", f)
        if m:
            return value(m.group(1)) - (value(m.group(2)) if m.group(2) else 0)
        raise ValueError(f"dashboard_values() does not support: ={f}")

    return {c.coordinate: value(c.coordinate) for row in ws.iter_rows() for c in row
            if isinstance(c.value, str) and c.value.startswith("=")}


def cache_chart(ws, answers):
    """Store the plotted numbers in the chart so it is drawn before Excel calculates."""
    def cells(ref):
        return [c for row in ws[ref.split("!")[1].replace("$", "")] for c in row]

    for s in ws._charts[0].series:
        pts = [NumVal(idx=i, v=str(answers[c.coordinate])) for i, c in enumerate(cells(s.val.numRef.f))]
        s.val.numRef.numCache = NumData(formatCode="General", ptCount=len(pts), pt=pts)
        # category labels are text, so they need a string reference
        labels = [StrVal(idx=i, v=c.value) for i, c in enumerate(cells(s.cat.numRef.f))]
        s.cat = AxDataSource(strRef=StrRef(f=s.cat.numRef.f, strCache=StrData(ptCount=len(labels), pt=labels)))
        head = ws[s.tx.strRef.f.split("!")[1].replace("$", "")].value
        s.tx.strRef.strCache = StrData(ptCount=1, pt=[StrVal(idx=0, v=head)])


def store_answers(path, answers):
    """Write the calculated answers next to the formulas in the dashboard (the first sheet)."""
    part = "xl/worksheets/sheet1.xml"
    tmp = path.with_suffix(".tmp")
    stored = set()

    def put(m):
        stored.add(m.group(2))
        return f"{m.group(1)}<v>{answers[m.group(2)]!r}</v></c>"

    with zipfile.ZipFile(path) as src, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as dst:
        for item in src.infolist():
            data = src.read(item.filename)
            if item.filename == part:
                data = re.sub(r'(<c r="([A-Z]+\d+)"[^>]*><f>[^<]*</f>)<v\s*(?:/>|></v>)</c>', put,
                              data.decode("utf-8")).encode("utf-8")
            dst.writestr(item, data)
    if stored != set(answers):
        tmp.unlink()
        raise RuntimeError(f"{len(set(answers) - stored)} dashboard answers could not be stored")
    tmp.replace(path)


def build(results, out, mode):
    wb = Workbook()
    wb.remove(wb.active)
    cases_by_area = {}
    for area, (title, _) in SHEETS.items():
        cases = load(area)
        cases_by_area[area] = cases
        ws = wb.create_sheet(title)
        ws.sheet_properties.tabColor = TEAL
        write_case_sheet(ws, cases, results)
    dash = wb.create_sheet("Summary Dashboard", 0)
    dash.sheet_properties.tabColor = "FFD84D"
    write_dashboard(dash, [t for t, _ in SHEETS.values()], cases_by_area, mode)
    wb.active = 0
    wb.properties.title = "PlayNCode – Complete Software Testing Suite"
    wb.properties.creator = "PlayNCode QA"
    answers = dashboard_values(wb, dash)
    cache_chart(dash, answers)
    wb.calculation.fullCalcOnLoad = True  # Excel still recalculates when the file is opened for editing
    wb.save(out)
    store_answers(Path(out), answers)
    return cases_by_area


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--results", action="store_true", help="also build the _Results workbook from JUnit reports")
    ap.add_argument("--out-dir", default=str(HERE))
    a = ap.parse_args()
    out_dir = Path(a.out_dir)
    plan = out_dir / "Complete_Software_Testing_Suite.xlsx"
    build({}, plan, "plan")
    print(f"wrote {plan}")
    if a.results:
        res = collect_results()
        res_path = out_dir / "Complete_Software_Testing_Suite_Results.xlsx"
        build(res, res_path, "results")
        counts = {}
        for s, _, _ in res.values():
            counts[s] = counts.get(s, 0) + 1
        print(f"wrote {res_path}: results for {len(res)} cases {counts}")


if __name__ == "__main__":
    main()
