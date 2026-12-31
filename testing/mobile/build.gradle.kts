// PlayNCode mobile UI test suite.
// A separate `com.android.test` module that instruments the existing :app module,
// so no test code or test dependency is added to the application itself.
plugins {
    alias(libs.plugins.android.test)
}

android {
    namespace = "com.example.playncode.qa"
    compileSdk = 36

    // The application under test.
    targetProjectPath = ":app"

    defaultConfig {
        minSdk = 24
        targetSdk = 34
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        // Defaults; override with -Pandroid.testInstrumentationRunnerArguments.<name>=<value>
        testInstrumentationRunnerArguments["apiBase"] = "http://10.0.2.2:8080/playncode_api/"
        testInstrumentationRunnerArguments["runJdoodle"] = "false"
        // Clear the app's data between test classes is done by the tests themselves
        // (SharedPreferences reset), so no orchestrator is needed.
    }

    // Backend seed data is the oracle for lesson/quiz/coding content checks.
    sourceSets["main"].assets.directories.add(rootProject.file("../backend/seed").path)

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
    implementation(libs.ext.junit)
    implementation(libs.junit)
    implementation(libs.test.core)
    implementation(libs.test.runner)
    implementation(libs.test.rules)
    implementation(libs.espresso.core)
    implementation(libs.espresso.contrib)
    implementation(libs.espresso.intents)
    implementation(libs.espresso.accessibility)
    implementation(libs.uiautomator)
    // Same UI libraries as the app, so matchers can reference Material/RecyclerView types.
    implementation(libs.material)
    implementation(libs.appcompat)
}
