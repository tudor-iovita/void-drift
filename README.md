# VoidDrift

A 2D vector space combat and asteroid-mining arcade game built in vanilla ES2017 JavaScript and HTML5 canvas.

Zero dependencies, no build step—just native ES modules (`<script type="module">`).

## Running Locally

Because browsers enforce CORS on ES module imports, serve the project over HTTP rather than opening `index.html` via `file://`:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in Chrome 61+, Firefox 60+, Safari 11+, or Edge 16+.
