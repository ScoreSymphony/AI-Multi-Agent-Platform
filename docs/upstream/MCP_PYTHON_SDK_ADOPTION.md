# MCP Python SDK Optional Adapter Adoption Review

- **Project name:** Model Context Protocol Python SDK
- **Canonical upstream repository:** https://github.com/modelcontextprotocol/python-sdk
- **Adopted version:** 2.2.0
- **Pinned tag/commit:** `v2.3.0` / `2118f14f8a19bc158d8a1cf90af58d85d187f849`
- **Integration category:** optional adapter/library dependency
- **Platform boundary:** `ai_multi_agent_platform.adapters.mcp_sdk`
- **Reviewer:** ScoreSymphony
- **Review date:** 2026-09-14
- **Related issue:** #12

This review was refreshed for the grouped dependency update in PR #1004.

## Decision

**Approved** as an optional implementation of the platform-owned `MCPClient` boundary.

The SDK is not a canonical platform dependency. Capability identity, schemas, policy, governance, traces, errors, evidence references and provider routing remain platform-owned. Installing the base package does not install MCP; users that need the official transport install the `mcp` extra.

## Version and provenance

- [x] Canonical upstream verified as `modelcontextprotocol/python-sdk`.
- [x] Tag `v2.3.0` resolves to commit `2118f14f8a19bc158d8a1cf90af58d85d187f849`.
- [x] Production dependency is pinned exactly as `mcp==2.3.0` in the optional `mcp` extra.
- [x] Development/CI installs the same exact version so integration drift is visible.
- [x] Upstream package requires Python >=3.10; the platform requires Python >=3.12.
- [x] Upstream classifies the package as production/stable.

## License review

The SDK at `v2.3.0` is MIT licensed. No SDK source is copied, vendored or forked into this repository.

The material dependency set resolved/reviewed for the SDK is permissively licensed. The reviewed licenses include MIT, BSD-3-Clause, Apache-2.0 and PSF-2.0 families. Representative direct dependencies include:

- `anyio` — MIT;
- `httpx2` — BSD-3-Clause;
- `mcp-types` — distributed from the same MIT-licensed MCP SDK project;
- `pydantic` — MIT;
- `starlette` — BSD-3-Clause;
- `python-multipart` — Apache-2.0;
- `sse-starlette` — BSD-3-Clause;
- `uvicorn` — BSD-3-Clause;
- `jsonschema` — MIT and already separately reviewed by this repository;
- `PyJWT` — MIT;
- `typing-extensions` — PSF-2.0;
- `typing-inspection` — MIT;
- `opentelemetry-api` — Apache-2.0.

The SDK's authentication dependency path can additionally resolve `cryptography` when installed by upstream requirements. Those packages remain external installed distributions with their own license metadata; this repository does not redistribute their source.

## Functional fit

The official SDK supplies the two transports required by #12 without making either transport canonical:

- stdio subprocess connections for local MCP servers;
- Streamable HTTP connections for deployed MCP servers.

The adapter uses the SDK's high-level `Client` for initialization, tool discovery and tool invocation. It deliberately does not rely on the legacy/deprecated MCP ping request for health; successful transport connection and protocol negotiation are used instead.

The 2.2.0 baseline review also accounts for the upstream behavior changes relevant to this boundary: HTTP redirects are constrained to the endpoint origin (with same-host HTTP-to-HTTPS upgrade allowed), legacy stateful Streamable HTTP sessions gain idle/session limits on the server side, and OAuth metadata validation is stricter. The platform's current claimed client/tool Streamable-HTTP profile remains compatible under the retained official protocol and platform integration tests.

## Architecture fit

- [x] SDK imports exist only below `ai_multi_agent_platform.adapters`.
- [x] The existing core architecture test continues to forbid importing `mcp` from core modules.
- [x] `MCPServerConfig`, `MCPTool` and `MCPClient` remain platform-owned projections.
- [x] SDK/Pydantic result objects are converted to canonical JSON before returning from the adapter.
- [x] MCP server/session/transport identifiers never become canonical Task, Run, Agent, Tool Invocation, Node or Worker identities.
- [x] Removing the optional dependency leaves native capabilities and core imports functional.

## Security and data handling

The stdio transport can start a configured local process; the Streamable HTTP transport can make network requests to a configured MCP endpoint. These actions are adapter capabilities and must remain subject to platform policy and deployment configuration.

`MCPServerConfig.environment` may contain credentials or other sensitive values. The adapter passes them to the stdio transport but deliberately excludes them from canonical adapter metadata and persistent invocation audit events.

Tool arguments and returned output are not automatically copied into the default persistent invocation audit stream. The observer records identifiers, lifecycle state, policy/approval information, placement and namespaced provider metadata instead.

## Resource footprint

- no GPU requirement;
- no platform-owned daemon or mandatory port;
- stdio servers consume one subprocess while connected;
- Streamable HTTP uses normal client networking;
- no recurring paid service is introduced;
- all ongoing cost remains determined by the user's own MCP servers/infrastructure.

## Replaceability and exit strategy

`MCPPythonSDKClient` is only one implementation of the small platform-owned `MCPClient` protocol. A different MCP library or a platform-owned transport can replace it while leaving `CapabilityRegistry`, `CapabilityInvoker`, agents and task contracts unchanged.

Removal steps:

1. remove `mcp==2.3.0` from the optional and development dependency sets;
2. remove or replace `adapters/mcp_sdk.py`;
3. retain `adapters/mcp.py` if another implementation still satisfies `MCPClient`;
4. run native/core architecture tests to verify MCP remains optional.

No persisted-data migration is required because canonical audit events and capability records do not serialize SDK objects.

## Validation requirements

- [x] Real stdio server fixture exists using the official SDK.
- [x] Integration test launches the stdio server and invokes its tool through the canonical registry/invoker path.
- [x] Streamable HTTP is supported by the concrete client through endpoint configuration.
- [x] Official `2025-11-25` client/tool Streamable-HTTP protocol conformance passes with SDK 2.3.0.
- [x] Ambiguous endpoint+command configurations are rejected.
- [x] MCP output schemas are projected into canonical capability schemas.
- [ ] Final repository CI is green on the merge-ready PR head.

A future SDK upgrade must be an explicit version change and must repeat license/provenance review plus the real transport integration test. No MCP SDK version is allowed to redefine canonical platform contracts.


## 2026-12-30 update candidate

Candidate `v2.4.1` / `8472c8a24364fe3015cae5948de5f58904edd708`, MIT LICENSE. 2.4 drops Python 3.10 (platform baseline >=3.12 unaffected), adds OAuth/extension/Skills functionality; 2.4.1 bounds decoding and log payloads. Do not adopt provisional APIs or change the 2025-11-25 claimed profile. Repeat real stdio/HTTP and official stable conformance, optionality and resolved dependency/license review. Previous 2.3.0 is the rollback pin.

### Distribution and material transitive-license review (2026-12-31)

PyPI wheel `mcp-2.4.1-py3-none-any.whl`, SHA-256 `172d0b4eca9ec477363d66482792d4f94fffed40d63983403bf4ed9d179f0681`, was downloaded, hash verified, LICENSE inspected (MIT). Base `mcp-types` changes 2.3.0 → 2.4.1; both wheel LICENSE files are MIT, target SHA-256 `7de6ba58ee5448a5609e7b78781c84bea90d6dbf624eaee0f62ff1adc8be8f3a`. Separate wheel-only pip dry-run resolutions of mcp 2.3.0 and 2.4.1 on Python 3.12/Linux x86_64 each contain 28 distributions; only mcp and mcp-types differ, with neither package set nor other exact resolved versions/declared license metadata changing. Base requirements preserve Pydantic >=2.12 and Windows pywin32 >=311 for Python <3.15; 3.15-specific constraints increase to Pydantic >=2.14 and pywin32 >=312. No new required optional features or vendored source; preserve downstream notices. This is representative 3.12 resolution evidence, not a universal lockfile or 3.15 runtime certification. Fresh repository CI and existing protocol/optional environment conformance remain required.
