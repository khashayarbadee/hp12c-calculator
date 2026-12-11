# Required two-product layout and automatic Downloads delivery

Owner clarification dated 2026-10-25. This overrides earlier generic one-folder build-tree examples. This is an implementation specification; no product was built by this planning task.

## 1. Exact locations

| Product | Source/project folder | Required output |
|---|---|---|
| Offline Windows desktop | C:\Local Repositories\HP_12C_Platinium_calculator | Portable application in release\, automatically copied to C:\Users\Khash\Downloads\HP12CPlatinum.exe |
| Static online calculator | C:\Local Repositories\HP_12C_Platinium_calculator - web version | Upload-ready dist\ and release-web\HP12CPlatinum-web-cloudflare.zip |

The Downloads location above was verified from the user's Windows known-folder setting. Downloads receives the final executable and metadata, not the source project. Preserve the requested directory spelling and spaces; the application title is HP 12C Platinum.

Keep existing plans, references and owner files. Do not reset Git, overwrite unrelated files, change the live Finance Calc Station landing page, or deploy publicly as part of this local implementation.

## 2. One core and renderer, two usable products

Keep the canonical TypeScript calculation engine, UI, keymap and shared tests in the WEB project: src/core, src/ui, assets and tests. It builds a complete static calculator independently of the desktop folder. No server-side calculation API is required.

Keep the Electron main/preload and packaging/run/staging scripts in the DESKTOP project. Build the sibling web project and stage that exact validated renderer under a generated renderer\ directory before packaging. Do not maintain a second financial engine. The finished desktop app must never fetch financecalcstation.com, load loose sibling source at runtime, require a separate Chrome installation, or depend on a local development server.

Document the desktop build-time sibling dependency and allow a configurable web-source path defaulting to the exact sibling above. Fail clearly if source/dependencies are missing or the web build fails; never package stale cached renderer files. Both finished products must work independently at runtime. Record one version/build ID and a renderer file/hash manifest for web/desktop parity.

## 3. Web delivery for financecalcstation.com

Provide commands inside the WEB folder: npm ci, npm test, npm run typecheck, npm run build and npm run package:web.

Required outputs:

- dist\index.html at the build-folder root, with every required JS/CSS/font/icon/worker asset.
- release-web\HP12CPlatinum-web-cloudflare.zip, with index.html at the archive root, not inside an extra dist folder.
- WEB_UPLOAD_INSTRUCTIONS.md explaining standalone upload and integration into financecalcstation.com under /hp-12c/.

Exclude source, node_modules, research PDFs/photos, credentials, caches and desktop artifacts from deployable files. Use relative/configurable assets and test root hosting and /hp-12c/ hosting, including direct refresh and worker/font loading. If an Electron-specific build changes asset locations, keep behavior/source/version identical and verify parity.

Explain how to merge the calculator into the existing site's deployment package while preserving the landing page. Uploading a calculator-only ZIP over the whole site's project root could replace the landing page; the instructions must distinguish those cases. Prepare local deliverables and integration instructions; actual deployment is outside this task.

## 4. Automatic desktop delivery every successful build/package/normal run

Provide commands inside the DESKTOP folder:

- npm run desktop:dev: source development preview only; never counted as final release delivery.
- npm run desktop:package: validate/build, package a Windows x64 portable executable, and automatically publish it to Downloads.
- npm run desktop:run and npm start: execute the package/publication workflow, then launch the delivered Downloads executable.

Use one shared release-publication script invoked by the package and normal-run commands. Downloads copying must not be a forgotten manual instruction. Each successful desktop packaging run must:

1. Build current source, complete required checks, package and identify the actual runnable portable application. Do not select an installer or stale executable by modification-time guessing.
2. Keep a project release\ artifact. Copy it to a temporary sibling file in Downloads, verify size/SHA256 against the package output, then replace the stable latest filename C:\Users\Khash\Downloads\HP12CPlatinum.exe.
3. Write C:\Users\Khash\Downloads\HP12CPlatinum.build.json containing version, build timestamp, source revision/build ID, original artifact path, final byte size and SHA256. An additional checksum text file is optional.
4. Verify the delivered latest file and report its exact path. Failed build/package/copy/verification must fail the command; never describe an old existing executable as the newly shipped version.
5. For desktop:run/npm start, launch the newly delivered Downloads executable and test the actual packaged application.

Normal end-user launches of an already built executable do not rebuild source or copy the app onto itself. "Every run" here means the implementing agent's successful build/package/normal-run workflow, rather than making the calculator perform self-copying on every user launch.

Resolve the Downloads known folder through Windows in the future build script, with a documented override; this user's verified expected result is the path above. Preserve every other Downloads file. Do not clear that folder. If the latest executable is running/locked, close only this project's controlled instance gracefully or stop with a clear locked-file failure. Never kill unrelated processes or delete arbitrary executables.

## 5. Completion evidence

Deliver BOTH source projects in their required folders, current portable executable/build metadata in Downloads after the final successful build, static web folder/Cloudflare ZIP and upload instructions.

Run shared-engine tests and real Chrome plus packaged-executable tests: Backspace/Delete, resize during unfinished work, TVM/NPV/IRR, statistics/dates, saved programs, persistence and offline operation. Verify package-versus-Downloads SHA256/size and renderer source/build parity. Report actual commands/results and outstanding hardware-oracle limits honestly.

Keep generated renderer copies, release executables and Cloudflare ZIPs out of source control; provide reproducible scripts. Follow all detailed base specifications and actual tool/filesystem permissions. No calculator implementation, executable or deployment is created merely by writing this specification.
