# Compatible skills and resources

Prefer existing project-specific scripts and instructions. No engine rewrite or runtime dependency is warranted. Review external skills and pinned versions before use; do not execute arbitrary third-party instructions.

| Task | Resource | Use / requirements |
|---|---|---|
| Game logic/balance | game/sim.js and checks/*.js; https://nodejs.org/ | Deterministic seeded replay; Node built-ins, compare actual outcomes/inputs, avoid changing tests just to pass |
| Canvas/UI/UX | https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API | Rendering, scaling and accessibility; preserve fixed view, touch hit regions |
| Browser testing/agent automation | https://github.com/microsoft/playwright | Existing .cjs scripts, install reviewed/pinned Node Playwright and Chromium; use touch, gamepad simulation, traces |
| Android/WebView | https://developer.android.com/develop/ui/views/layout/webapps/load-local-content | Native host, stable origin, offline isolation; SDK/JDK per ENVIRONMENT |
| Android performance | https://developer.android.com/studio/profile | Device/Studio profiler, startup CPU/memory and real frame pacing, no simulated FPS claims |
| Android installer | https://developer.android.com/reference/android/content/pm/PackageInstaller.SessionParams | Direct distribution permission/confirmation/callback policy; API-specific tests |
| Build | https://github.com/gradle/gradle | Existing pinned wrapper 8.13 and AGP 8.13.2; no speculative upgrade |
| Audio | https://github.com/FFmpeg/FFmpeg and https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API | FFmpeg/libopus for conversion, cue/mixer tests, offline decode; private masters excluded |
| Release automation | https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository and https://cli.github.com/ | Authorized GitHub UI/gh/API release asset upload; use current authenticated environment, inspect hash/signature and feed last |
| Play distribution | https://developer.android.com/guide/playcore/in-app-updates and https://support.google.com/googleplay/android-developer/answer/12085295 | Play-managed updates, exclude direct APK installer from Play build; reverify policy |
| Documentation | https://docs.github.com/en/get-started/writing-on-github | OPPS markdown, relative links, Git history; maintain evidence, no secret material |
| Website | https://developers.cloudflare.com/pages/ and Playwright above | Verify existing deployment target, mobile layout, truthful download links; Cloudflare only if actual project hosting confirmed |

Playwright and FFmpeg GitHub repositories, Android profiler/installer docs and Play permission policy were checked during audit. Other references are established official resources or repository-provided links, not newly installed skills. No third-party skill installation was performed. Prioritize in-repo skills/commands over unrelated Unity/Godot toolchains.
