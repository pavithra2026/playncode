"""Performance cases that need the server itself: database plans, settings, outages, slow links.

  python -m pytest testing/performance/server-checks --junitxml=testing/performance/reports/junit-server-checks.xml

PLAYNCODE_API_BASE: a backend started with PLAYNCODE_RATE_LIMITS=off (see testing/performance/README.md).
Works on XAMPP (Windows). Everything it stops or creates is started again or removed.
"""
import json
import os
import re
import socket
import statistics
import subprocess
import threading
import time
import uuid
from pathlib import Path
from urllib.parse import urlsplit

import pytest
import requests

ROOT = Path(__file__).resolve().parents[3]
XAMPP = Path(os.environ.get("XAMPP_HOME", "C:/xampp"))
API = os.environ.get("PLAYNCODE_API_BASE", "http://localhost:8080/playncode_api").rstrip("/")
REPORTS = ROOT / "testing/performance/reports"
pytestmark = pytest.mark.skipif(not (XAMPP / "mysql/bin/mysql.exe").is_file(), reason="needs XAMPP")


def sql(q, db="playncode"):
    r = subprocess.run([str(XAMPP / "mysql/bin/mysql.exe"), "-uroot", "-h127.0.0.1", *([db] if db else []), "-e", q], capture_output=True, text=True, timeout=300)
    assert r.returncode == 0, r.stderr
    rows = [l.split("\t") for l in r.stdout.splitlines()]
    return [dict(zip(rows[0], x)) for x in rows[1:]] if rows else []


def post(path, **data):
    return requests.post(f"{API}/{path}", data=data, timeout=15)


def start_mysql():
    subprocess.Popen([str(XAMPP / "mysql/bin/mysqld.exe"), f"--defaults-file={XAMPP / 'mysql/bin/my.ini'}", "--standalone"], cwd=XAMPP / "mysql",
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=0x08000008)


def stop_mysql():
    subprocess.run([str(XAMPP / "mysql/bin/mysqladmin.exe"), "-uroot", "-h127.0.0.1", "shutdown"], check=True, timeout=60)


def test_PERF_287_queries_use_indexes():
    plans = {
        "lessons": ("SELECT * FROM lessons WHERE language='python' AND lesson_no=1", "uq_language_lesson"),
        "quiz": ("SELECT question FROM quiz_questions WHERE lesson_id=(SELECT id FROM lessons LIMIT 1) ORDER BY sort_order, id", "fk_quiz_lesson"),
        "coding": ("SELECT question FROM coding_questions WHERE lesson_id=(SELECT id FROM lessons LIMIT 1)", "fk_coding_lesson"),
        "users": ("SELECT id FROM users WHERE email='pavi-none@playncode.test'", None)}
    for name, (q, key) in plans.items():
        row = sql("EXPLAIN " + q)[0]
        assert row["type"] != "ALL", (name, row)
        assert key is None or row["key"] == key, (name, row)
    used = sql("SELECT email FROM users LIMIT 1")[0]["email"]
    assert sql(f"EXPLAIN SELECT id FROM users WHERE email='{used}'")[0]["type"] == "const"


def test_PERF_288_opcache_is_on():
    ini = (XAMPP / "php/php.ini").read_text(encoding="latin-1")
    assert re.search(r"^\s*zend_extension\s*=\s*\"?(php_)?opcache", ini, re.M), "OPcache is not loaded in XAMPP's php.ini"
    assert not re.search(r"^\s*opcache\.enable\s*=\s*0", ini, re.M)


def test_PERF_289_password_hash_cost():
    out = subprocess.run([str(XAMPP / "php/php.exe"), "-r", "$a=[];for($i=0;$i<9;$i++){$t=microtime(1);password_hash('x',PASSWORD_DEFAULT);$a[]=(microtime(1)-$t)*1000;}sort($a);echo round($a[4]);"],
                         capture_output=True, text=True).stdout
    print("one bcrypt hash:", out, "ms")
    assert 50 <= int(out) <= 250, f"{out} ms"
    text = (ROOT / "testing/performance/README.md").read_text(encoding="utf-8")
    assert "cost factor" in text and "rate limit" in text.lower(), "the decision is not written in testing/performance/README.md"


def test_PERF_290_workers_fit_mysql_connections():
    conf = (XAMPP / "apache/conf/extra/httpd-mpm.conf").read_text(encoding="latin-1")
    threads = int(re.search(r"<IfModule mpm_winnt_module>.*?ThreadsPerChild\s+(\d+)", conf, re.S).group(1))
    connections = int(sql("SHOW VARIABLES LIKE 'max_connections'", None)[0]["Value"])
    assert threads <= connections, f"{threads} Apache threads but {connections} MySQL connections"


def test_PERF_291_capacity_estimate_is_written():
    text = (ROOT / "testing/performance/README.md").read_text(encoding="utf-8")
    m = re.search(r"Capacity estimate.*", text)
    assert m and re.search(r"\d+ learners", text[m.start():m.start() + 900]), "no capacity estimate in testing/performance/README.md"


def test_PERF_296_cleanup_removes_only_perf_accounts():
    for i in range(3):
        assert post("register.php", name="Perf Cleanup", email=f"perf-clean-{uuid.uuid4().hex[:8]}@playncode.test", password="Perf#Clean1").json()["status"] == "success"
    count = lambda where: int(sql(f"SELECT COUNT(*) n FROM users WHERE {where}")[0]["n"])
    others = count("email NOT LIKE 'perf-%@playncode.test'")
    assert count("email LIKE 'perf-%@playncode.test'") >= 3
    subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(ROOT / "testing/performance/tools/cleanup-perf-users.ps1")], check=True, capture_output=True, timeout=120)
    assert count("email LIKE 'perf-%@playncode.test'") == 0
    assert count("email NOT LIKE 'perf-%@playncode.test'") == others


def login_p95(api, email):
    times = []
    for _ in range(60):
        r = requests.post(f"{api}/login.php", data={"email": email, "password": "Large#Table1"}, timeout=15)
        assert r.json()["status"] == "success", r.text
        times.append(r.elapsed.total_seconds() * 1000)
    return sorted(times)[56]


def test_PERF_292_login_with_a_large_users_table():
    """100 000 extra users in a separate database, served by PHP's own small web server."""
    db = "playncode_perf_large"
    assert not sql(f"SHOW DATABASES LIKE '{db}'", None), f"{db} already exists"
    php, port = str(XAMPP / "php/php.exe"), 8095
    env = {**os.environ, "PLAYNCODE_DB_NAME": db, "PLAYNCODE_RATE_LIMITS": "off"}
    server = None
    try:
        sql(f"CREATE DATABASE {db}", None)
        for t in ("users", "password_resets", "lessons", "quiz_questions", "coding_questions", "rate_limits"):
            sql(f"CREATE TABLE {db}.{t} LIKE playncode.{t}", None)
        server = subprocess.Popen([php, "-S", f"127.0.0.1:{port}", str(ROOT / "testing/backend-harness/router.php")], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(2)
        api, email = f"http://127.0.0.1:{port}/playncode_api", "perf-large-me@playncode.test"
        assert requests.post(f"{api}/register.php", data={"name": "Large", "email": email, "password": "Large#Table1"}, timeout=15).json()["status"] == "success"
        login_p95(api, email)  # warm up
        small = login_p95(api, email)
        sql("INSERT INTO users (name, email, password_hash) SELECT 'Bulk', CONCAT('perf-bulk-', seq, '@playncode.test'), REPEAT('x', 60) FROM seq_1_to_100000", db)
        assert int(sql("SELECT COUNT(*) n FROM users", db)[0]["n"]) == 100001
        large = login_p95(api, email)
        print(f"login p95: {small:.0f} ms with 1 user, {large:.0f} ms with 100 001 users")
        assert large <= small * 1.10, f"{small:.0f} ms -> {large:.0f} ms"
    finally:
        if server:
            server.kill()
        sql(f"DROP DATABASE IF EXISTS {db}", None)


class SlowLink:
    """TCP proxy: every chunk waits 100 ms; 1 % of them wait 300 ms more, like a lost packet that is sent again."""

    def __init__(self, target, port=8096):
        self.target, self.n = target, 0
        self.s = socket.create_server(("127.0.0.1", port))
        threading.Thread(target=self._accept, daemon=True).start()

    def _accept(self):
        while True:
            try:
                c, _ = self.s.accept()
            except OSError:
                return
            up = socket.create_connection(self.target)
            threading.Thread(target=self._pump, args=(c, up, 0.1), daemon=True).start()
            threading.Thread(target=self._pump, args=(up, c, 0.0), daemon=True).start()

    def _pump(self, a, b, delay):
        try:
            while data := a.recv(65536):
                self.n += 1
                time.sleep(delay + (0.3 if self.n % 100 == 0 else 0))
                b.sendall(data)
        except OSError:
            pass
        finally:
            for x in (a, b):
                try:
                    x.shutdown(socket.SHUT_RDWR)
                except OSError:
                    pass


def journey(base):
    """Register, log in, read a lesson, quiz and exercise. Returns the time of each request in ms."""
    s, out = requests.Session(), []
    u = {"name": "Perf Link", "email": f"perf-link-{uuid.uuid4().hex[:8]}@playncode.test", "password": "Perf#Link1"}
    for method, path, data in (("post", "register.php", u), ("post", "login.php", u), ("get", "getLessonDetail.php", None), ("get", "get_quiz.php", None), ("get", "get_coding.php", None)):
        kw = {"data": data} if data else {"params": {"lesson_id": 1, "language": "python"}}
        r = getattr(s, method)(f"{base}/{path}", timeout=15, **kw)
        assert r.status_code == 200 and r.json(), r.text
        out.append(r.elapsed.total_seconds() * 1000)
    return out


def test_PERF_297_slow_link():
    u = urlsplit(API)
    link = SlowLink((u.hostname, u.port or 80))
    try:
        fast = [t for _ in range(20) for t in journey(API)]
        slow = [t for _ in range(20) for t in journey(f"http://127.0.0.1:8096{u.path}")]
    finally:
        link.s.close()
    p95 = lambda x: sorted(x)[int(len(x) * .95) - 1]
    added = p95(slow) - p95(fast)
    print(f"p95 {p95(fast):.0f} ms -> {p95(slow):.0f} ms; median +{statistics.median(slow) - statistics.median(fast):.0f} ms")
    assert 60 <= added <= 450, f"p95 rose by {added:.0f} ms"


def sample(stop, log):
    while not stop.is_set():
        t = time.time()
        try:
            r = requests.get(f"{API}/getLessonDetail.php", params={"lesson_id": 1, "language": "python"}, timeout=10)
            log.append((t, r.status_code, r.text[:300]))
        except requests.RequestException:
            log.append((t, 0, ""))
        time.sleep(0.25)


def outage(stop_it, start_it, down_for):
    stop, log = threading.Event(), []
    w = threading.Thread(target=sample, args=(stop, log))
    w.start()
    try:
        time.sleep(5)
        stop_it()
        down = time.time()
        time.sleep(down_for)
        start_it()
        up = time.time()
        time.sleep(20)
    finally:
        stop.set()
        w.join()
    return log, down, up


def test_PERF_293_mysql_outage():
    log, down, up = outage(stop_mysql, start_mysql, 30)
    during = [x for x in log if down + 1 < x[0] < up]
    assert during and all(c == 500 and "Database error" in b and "Stack" not in b for _, c, b in during), during[:3]
    late = [x for x in log if x[0] > up + 10]
    assert late and all(c == 200 for _, c, _ in late), late[:3]


def test_PERF_294_apache_restart():
    """Needs PLAYNCODE_HTTPD_CONF: the config of the test Apache that serves PLAYNCODE_API_BASE."""
    conf = os.environ.get("PLAYNCODE_HTTPD_CONF")
    if not conf:
        pytest.skip("set PLAYNCODE_HTTPD_CONF to the test server's httpd.conf")
    pid = int(Path(re.search(r'PidFile "([^"]+)"', Path(conf).read_text()).group(1)).read_text())
    httpd = str(XAMPP / "apache/bin/httpd.exe")
    log, down, up = outage(lambda: subprocess.run(["taskkill", "/PID", str(pid), "/T", "/F"], check=True, capture_output=True),
                           lambda: subprocess.Popen([httpd, "-f", conf], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=0x08000008), 5)
    assert all(c == 200 for t, c, _ in log if t < down - 1)
    late = [x for x in log if x[0] > up + 5]
    assert late and all(c == 200 for _, c, _ in late), late[:3]


def test_PERF_286_no_slow_queries():
    """Needs PLAYNCODE_SLOW_LOG: MySQL slow log written during the load profile with long_query_time=0.1."""
    path = os.environ.get("PLAYNCODE_SLOW_LOG")
    if not path or not Path(path).is_file():
        pytest.skip("run the load profile with the slow query log on first")
    slow = [l for l in Path(path).read_text(errors="replace").splitlines() if re.match(r"(?i)\s*(select|insert|update|delete)", l) and "SLEEP" not in l]
    assert not slow, f"{len(slow)} statements took over 100 ms, e.g. {slow[0][:160]}"


def test_PERF_295_logs_stay_healthy_in_soak():
    """Needs PLAYNCODE_SOAK_LOGS: folder with access/error log copies and sizes.json from the soak."""
    d = os.environ.get("PLAYNCODE_SOAK_LOGS")
    if not d:
        pytest.skip("run the soak profile first")
    s = json.loads((Path(d) / "sizes.json").read_text())
    per_request = s["access_bytes"] / max(1, s["requests"])
    print(f"{per_request:.0f} bytes of access log per request; {s['php_messages']} PHP messages")
    assert 60 <= per_request <= 400
    assert s["php_messages"] == 0, f"{s['php_messages']} PHP warnings/notices in error.log"


def test_PERF_298_no_regression_against_baseline():
    """Smoke p95 of this run against the summaries committed in git (HEAD)."""
    worse, compared = [], 0
    for f in sorted(REPORTS.glob("*-smoke-summary.json")):
        old = subprocess.run(["git", "-C", str(ROOT), "show", f"HEAD:testing/performance/reports/{f.name}"], capture_output=True)
        if old.returncode:
            continue
        a, b = json.loads(old.stdout), json.loads(f.read_text(encoding="utf-8"))
        was = {e["ep"]: e["p95"] for e in a["endpoints"]}
        for e in b["endpoints"]:
            if e["ep"] not in was:
                continue
            before, now = was[e["ep"]], e["p95"]
            compared += 1
            if now > before * 1.25 and now - before > 10:  # under 10 ms is timer noise
                worse.append(f"{f.stem} {e['ep']}: {before:.0f} -> {now:.0f} ms")
    assert compared > 20, f"only {compared} endpoints compared"
    assert not worse, worse
