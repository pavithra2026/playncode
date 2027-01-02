<p align="center">
  <img src="frontend/app/src/main/ic_launcher-playstore.png" width="120" alt="PlayNCode icon">
</p>

# PlayNCode

A bite-sized coding-lessons app for Android. Learners pick a language, read a short lesson,
take a 3-question timed quiz, then fix a small program that is run online and checked against
the expected output.

- **10 courses, 92 lessons**: Python, Java, C, C++, JavaScript, Kotlin, PHP, SQL, HTML, CSS
- **276 quiz questions** and **77 coding exercises** (HTML/CSS have no runnable exercises)
- Accounts (sign up, log in, forgot password with an emailed code) stored in MySQL
- Android app (Java) + PHP/MySQL backend running on XAMPP

---

## Set up on a new Windows machine

You need three programs. Install them once:

| Program | Get it |
|---|---|
| **Git** | `winget install --id Git.Git -e` or https://git-scm.com |
| **Android Studio** | `winget install --id Google.AndroidStudio -e` or https://developer.android.com/studio |
| **XAMPP** (PHP 8.x) | `winget install --id ApacheFriends.Xampp.8.2 -e` or https://www.apachefriends.org |

Install XAMPP in the default folder `C:\xampp`. No extra Java is needed; Android Studio's built-in one is used.

### 1. Get the code

```powershell
cd $HOME\AndroidStudioProjects
git clone https://github.com/pavithra2026/playncode PlayNCode
cd PlayNCode
```

### 2. Start the backend (one command)

Double-click **`backend\setup-backend.bat`**, or run:

```powershell
powershell -ExecutionPolicy Bypass -File backend\setup-backend.ps1
```

It sets Apache to port **8080**, publishes the API, starts MySQL and Apache, creates the
`playncode` database with all lessons, and checks that it answers. It is safe to run again.
When it finishes, http://localhost:8080/playncode_api/ shows the lesson counts.

After a reboot, start the servers again with **`backend\start-backend.bat`**
(or use the XAMPP Control Panel: *Start* Apache and MySQL).

### 3. Optional keys

In the `frontend` folder, copy `local.properties.example` to `local.properties` (or add the lines to the one Android Studio
created) to enable the online features:

| Key | Feature | Without it |
|---|---|---|
| `openrouter.apiKey` | AI chatbot on the **Daily Facts** tab ([keys](https://openrouter.ai/keys)) | Bot replies that it isn't set up |

`local.properties` is in `.gitignore`, so keys are never pushed.

**Run Code** on the Coding Practice screen is set up in the backend: copy
`backend/playncode_api/includes/run_config.example.php` to `run_config.php` (same folder) and add your
[free JDoodle keys](https://www.jdoodle.com/compiler-api). Git ignores that file, and the keys are never inside the app.

**Forgot password emails** are set up in the backend, not here: see
[Forgot password emails](backend/README.md#forgot-password-emails). Without it the app says
"Email is not set up on the server yet".

### 4. Run the app

1. Android Studio → **Open** → the **`PlayNCode\frontend`** folder. Let Gradle sync finish (first time downloads Gradle 9.9 and the SDK parts it needs).
2. **Device Manager** → create a virtual device (any phone, API 34+) if you don't have one.
3. Press **Run ▶**. Sign up with any email, log in, open a course.

The app talks to the backend at `10.0.2.2:8080`, which is how the emulator reaches your PC.

### Real phone instead of the emulator

1. Phone and PC on the same Wi-Fi.
2. Run once in an **Administrator** PowerShell: `backend\setup-backend.ps1 -AllowPhone` (opens port 8080 in the firewall; it also prints the PC's IP).
3. In `frontend\local.properties` set `playncode.apiHost=<that IP>`, then Run again.

---

## Project layout

```
PlayNCode/
├── frontend/                     Android app (Java): open this folder in Android Studio
│   ├── app/
│   │   ├── build.gradle.kts      reads backend address + keys from local.properties
│   │   └── src/main/
│   │       ├── java/com/example/playncode/
│   │       │   ├── *Activity.java  one screen each (Splash, Onboarding, Login, Signup, Home,
│   │       │   │                 Library, <Language>Lessons, LessonDetail, Quiz, Coding, …)
│   │       │   ├── network/      ApiClient (backend), ApiService (endpoints)
│   │       │   ├── model/        JSON response classes
│   │       │   └── adapter/      list adapters
│   │       └── res/              layouts, icons, colours, launcher icon (mipmap-*)
│   ├── local.properties.example  template for backend address + keys
│   └── gradlew, gradle/, *.gradle.kts   build files
├── backend/                      PHP + MySQL server
│   ├── playncode_api/            PHP API served by Apache (see backend/docs/API.md)
│   │   └── includes/             DB config + shared helpers (blocked from the web)
│   ├── docs/                     API.md (every endpoint) and API_TEST_REPORT.md (latest results)
│   ├── seed/<language>.json      all lesson, quiz and coding content
│   ├── schema.sql                MySQL tables
│   ├── setup_db.php              creates the DB and loads seed/*.json (keeps users)
│   ├── setup-backend.ps1/.bat    one-step XAMPP setup
│   ├── start-backend.bat         start Apache + MySQL after a reboot
│   └── tests/api_test.php        end-to-end API tests
├── website/                      showcase website (React + Tailwind), see website/README.md
└── testing/                      1,200 test cases, test code, reports, Excel; see testing/README.md
```

## Showcase website

A one-page product site lives in `website/`. Run it locally with:

```powershell
cd website
npm install
npm run dev
```

Then open http://localhost:5173. Details in [website/README.md](website/README.md).

## Changing lesson content

Edit `backend/seed/<language>.json`, then reload:

```powershell
C:\xampp\php\php.exe backend\setup_db.php
```

Lesson ids must stay in step with the lists in the app's `<Language>LessonsActivity.java`.

## Testing the backend

```powershell
C:\xampp\php\php.exe backend\tests\api_test.php --report=backend\docs\API_TEST_REPORT.md
```

Runs 91 checks (all success and error responses with their HTTP codes, security checks,
all 92 lessons, and the database-down case). See [backend/docs/API.md](backend/docs/API.md).

## Troubleshooting

| Problem | Fix |
|---|---|
| App says "Can't reach the server" | Backend not running: run `backend\start-backend.bat`. Check http://localhost:8080/playncode_api/ in a browser. |
| Setup says port 8080 is in use | Another program uses it. Stop it, or pick another port: change `Listen` in `C:\xampp\apache\conf\httpd.conf` and `playncode.apiPort` in `frontend\local.properties`. |
| MySQL won't start | Another MySQL is using port 3306. Stop it, then start again. Details: XAMPP Control Panel → MySQL → Logs. |
| XAMPP Control Panel shows Apache on port 80 | Just a label in the panel; Apache really uses 8080 after setup. |
| Works on emulator, not on phone | Use the PC's IP in `playncode.apiHost`, same Wi-Fi, and run setup once with `-AllowPhone` as Administrator. |
| Gradle sync fails on an old Android Studio | Update Android Studio (the project uses Android Gradle Plugin 9.5 / Gradle 9.9). |

## Security notes

- Passwords are hashed with bcrypt (`password_hash`). All SQL uses prepared statements.
- Forgot password needs a 6-digit code sent to the user's email. Codes expire after 10 minutes, allow 5 tries and work once.
- MySQL uses XAMPP's default `root` user with no password: keep the backend on your own PC/LAN.
- Earlier commits contained a JDoodle client secret. The keys now stay on the backend (`run_config.php`, ignored by Git);
  regenerate the secret in your JDoodle account since the old one is public in git history.
