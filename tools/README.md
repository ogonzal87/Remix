# Optional companion tools

The skills work with a brief alone. Open [Brand Studio](https://ogonzal87.github.io/Remix/brand-studio/) or [Rule Lab](https://ogonzal87.github.io/Remix/rule-lab/) in a browser. For offline use, open the local [Brand Studio](brand-studio/index.html) or [Rule Lab](rule-lab/index.html) file. Both use Postpetal, a fictional campaign planner. The sample directions, review queue and component rules are simulations.

Brand Studio stores directions in this browser. Export a PNG for the artwork or a JSON file to reopen a direction. An export may include photos you supplied. Check it before sharing. Rule Lab keeps choices and draft guidance in this browser when storage is available. Its reference links open external sources only when you follow them.

## Connect your own copies

Both modes can use the bundled demos. In Personal mode you can point Remix to your own tools instead.

From the root of the checkout, replace each example path with a real HTML file. Each connection is optional.

```sh
python3 -B install.py --personal --brand-studio "/path/to/brand-studio/index.html"
python3 -B install.py --personal --rule-lab "/path/to/rule-lab/index.html"
python3 -B core/library.py status
```

| Tool | What it does | How the skill uses it |
| --- | --- | --- |
| Brand Studio | Compare visual directions, pin assets and try a new format. | `$remix-brand` can inspect the controls with `path brand-studio` when asked. The example accepts a direction file, not an arbitrary brand kit. |
| Rule Lab | Try component rules in context and draft guidance. | `$remix-ds` uses `path rule-lab` to locate the lab when asked for a prototype. Each component maintains its own state and source notes. |

The lookup first checks personal connections in Personal mode. It can also resolve a bundled `tools/brand-studio/index.html` or `tools/rule-lab/index.html` when present. Standard ignores personal connections. A connection identifies a file. It never launches or changes a tool on its own.

Without a tool, Brand compares directions in conversation and Design Systems can build a small standalone example on request. To remove a connection use `python3 -B install.py --disconnect rule_lab` or `--disconnect brand_studio`. This leaves the connected files untouched.
