import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
}

// Backend location: put "playncode.apiHost=<ip>" (and optionally playncode.apiPort) in local.properties.
val localProps = Properties().apply {
    val f = rootProject.file("local.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
val apiHost: String = localProps.getProperty("playncode.apiHost", "10.0.2.2")
val apiPort: String = localProps.getProperty("playncode.apiPort", "8080")
// Third-party keys are kept out of git: add them to local.properties (see README).
fun secret(key: String): String = localProps.getProperty(key, "").trim()

// The app allows plain HTTP only to the local backend. Debug builds also allow playncode.apiHost,
// so a phone on the same Wi-Fi works without writing anyone's IP address into the repository.
val debugNetworkRes = layout.buildDirectory.dir("generated/playncode/debugRes").get().asFile
File(debugNetworkRes, "xml/network_security_config.xml").apply {
    parentFile.mkdirs()
    val hosts = listOf("10.0.2.2", "localhost", "127.0.0.1", apiHost).distinct()
    val xml = """<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="false" />
    <domain-config cleartextTrafficPermitted="true">
${hosts.joinToString("\n") { "        <domain includeSubdomains=\"false\">$it</domain>" }}
    </domain-config>
</network-security-config>
"""
    if (!exists() || readText() != xml) writeText(xml)
}

android {
    namespace = "com.example.playncode"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.example.playncode"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        buildConfigField("String", "API_BASE_URL", "\"http://$apiHost:$apiPort/playncode_api/\"")
        buildConfigField("String", "OPENROUTER_API_KEY", "\"${secret("openrouter.apiKey")}\"")
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    sourceSets.getByName("debug").res.srcDir(debugNetworkRes)
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
    implementation(libs.appcompat)
    implementation(libs.material)
    implementation(libs.activity)
    implementation(libs.constraintlayout)
    
    // Retrofit
    implementation("com.squareup.retrofit2:retrofit:2.9.0")
    implementation("com.squareup.retrofit2:converter-gson:2.9.0")
    implementation("com.squareup.okhttp3:okhttp:4.9.3")

    testImplementation(libs.junit)
    androidTestImplementation(libs.ext.junit)
    androidTestImplementation(libs.espresso.core)
}
