# Upstream Component Registry

This document is the canonical inventory for **architecture-significant third-party integrations** used by the AI Multi-Agent Platform. It also records the repository's current direct build/development packages separately so that the repository does not incorrectly imply that no third-party software is used.

A component is considered an architecture-significant **integrated upstream** only after its provenance entry is complete and the corresponding implementation is merged. Mention in an issue, roadmap, design discussion, or validation example does not make a component integrated.

## Required fields for architecture-significant upstreams

Each approved or integrated component must record:

- **Name**
- **Purpose**
- **Status**: candidate / approved / integrated / deprecated / removed
- **Integration category/categories**
- **Canonical upstream repository**
- **Pinned version/tag/commit or deployed revision**
- **Verified license**
- **License verification date**
- **Last review date**
- **Platform adapter/boundary**
- **Local source path** when vendored, forked, modified, or selectively ported
- **Source origin/path** when copied or selectively ported
- **Modified locally**: yes/no
- **Required notices / attribution**
- **Known compatibility constraints**
- **Security/deployment/resource constraints** where material
- **Required for baseline**: yes/no
- **Recurring paid service required**: yes/no
- **Update/review method**
- **Exit/replacement strategy**
- **ADR** when the upstream materially shapes canonical architecture

The machine-readable starting format is `upstream/PROVENANCE_TEMPLATE.yaml`.

## Current architecture-significant upstreams

### jsonschema

- **Purpose:** Draft 2020-12 JSON Schema validation for canonical capability input/output contracts.
- **Status:** integrated through #12.
- **Integration category/categories:** library dependency.
- **Canonical upstream repository:** `https://github.com/python-jsonschema/jsonschema`.
- **Pinned version/tag/commit or deployed revision:** `4.26.0`.
- **Verified license:** MIT.
- **License verification date:** 2026-09-02.
- **Last review date:** 2026-09-02.
- **Platform adapter/boundary:** internal validation implementation in `ai_multi_agent_platform.capabilities.invocation`; no upstream types are canonical API types.
- **Local source path:** none; normal package dependency only.
- **Source origin/path:** no upstream source copied into this repository.
- **Modified locally:** no.
- **Required notices / attribution:** package retains its upstream license metadata; no vendored source/NOTICE material is redistributed by this repository.
- **Known compatibility constraints:** Python >=3.12 platform baseline; direct package supports Python >=3.10. Full transitive resolution is not repository-locked yet.
- **Security/deployment/resource constraints:** in-process schema validation only; no network service, credentials, GPU, ports or external infrastructure.
- **Required for baseline:** yes, because canonical tool invocation validates declared schemas before execution.
- **Recurring paid service required:** no.
- **Update/review method:** explicit dependency update PR; review upstream release/security notes; run full CI plus capability validation/contract tests.
- **Exit/replacement strategy:** replace the internal validator with another Draft 2020-12-compatible implementation while preserving platform-owned `CapabilitySpec` and invocation contracts.
- **ADR:** none required for the library choice; canonical architecture remains implementation-neutral.
- **Adoption review:** `docs/upstream/JSONSCHEMA_ADOPTION.md`.

### tzdata

- **Purpose:** first-party IANA time-zone data fallback for Python `zoneinfo` on supported Windows runtimes.
- **Status:** integrated through #1031; provenance and release-policy review completed by #1032.
- **Integration category/categories:** library dependency.
- **Canonical upstream repository:** `https://github.com/python/tzdata`.
- **Pinned version/tag/commit or deployed revision:** `2026.6` / tag `2026.6` / `0d4342c29e1f64211181cf8ad2276cfa59c094ce`.
- **Verified license:** Apache-2.0 for the package; bundled IANA time-zone source data identifies itself as public domain.
- **License verification date:** 2026-12-30.
- **Last review date:** 2026-12-30.
- **Platform adapter/boundary:** Python standard-library `zoneinfo` fallback data source; no `tzdata` types appear in canonical platform contracts.
- **Local source path:** none; normal package dependency only.
- **Source origin/path:** no upstream package source or data is copied into this repository.
- **Modified locally:** no.
- **Required notices / attribution:** the installed package retains its Apache-2.0 license metadata; no package source is vendored or redistributed by this repository. The bundled IANA source data is marked public domain.
- **Known compatibility constraints:** platform Python >=3.12; pinned `tzdata==2026.6`; declared only for `platform_system == 'Windows'`. `zoneinfo` uses system IANA data when available and falls back to `tzdata`, so the normal non-Windows dependency/install path is unchanged.
- **Security/deployment/resource constraints:** data-only package; no network access, credentials, subprocess, service, database, GPU or external infrastructure is required.
- **Required for baseline:** yes on the supported Windows baseline; the environment marker keeps it uninstalled on platforms that use system IANA data.
- **Recurring paid service required:** no.
- **Update/review method:** explicit pinned dependency update; verify the `python/tzdata` release, PyPI provenance, package license and bundled IANA data treatment; preserve the Windows marker; run Windows timezone regression coverage, declared/resolved dependency inventory tests and full repository CI.
- **Exit/replacement strategy:** remove the package if the supported Windows baseline gains a reliable IANA system data source, or replace it with another `zoneinfo`-compatible data source while preserving canonical platform contracts and timezone behavior.
- **ADR:** none required because the existing Python standard-library timezone boundary is unchanged.
- **Provenance:** `upstream/tzdata.yaml`.
- **Adoption review:** `docs/upstream/TZDATA_ADOPTION.md`.

### Model Context Protocol Python SDK

- **Purpose:** optional concrete MCP transport for stdio subprocess and Streamable HTTP tool providers.
- **Status:** integrated through #12.
- **Integration category/categories:** optional adapter/library dependency.
- **Canonical upstream repository:** `https://github.com/modelcontextprotocol/python-sdk`.
- **Pinned version/tag/commit or deployed revision:** `v2.4.1` / `8472c8a24364fe3015cae5948de5f58904edd708`.
- **Verified license:** MIT for the SDK; material dependency set reviewed as permissive (MIT/BSD-3-Clause/Apache-2.0/PSF-2.0 families).
- **License verification date:** 2026-12-30.
- **Last review date:** 2026-12-30.
- **Platform adapter/boundary:** `ai_multi_agent_platform.adapters.mcp_sdk`, implementing the platform-owned `MCPClient` protocol from `ai_multi_agent_platform.adapters.mcp`.
- **Local source path:** none; normal optional package dependency only.
- **Source origin/path:** no upstream source copied into this repository.
- **Modified locally:** no.
- **Required notices / attribution:** installed packages retain their own upstream license metadata; no SDK source/NOTICE material is vendored or redistributed by this repository.
- **Known compatibility constraints:** platform Python >=3.12; SDK Python >=3.11; SDK v2.4.1 is the explicit compatibility target. Streamable HTTP replaces new SSE usage; stdio requires a runnable local command. The prior SDK 2.3.0 introduced restrictions on HTTP redirects to the endpoint origin (with same-host HTTP-to-HTTPS upgrade allowed) and tightens OAuth issuer validation; the retained `2025-11-25` client/tool Streamable-HTTP protocol profile remains a required CI acceptance gate for this update.
- **Security/deployment/resource constraints:** endpoint transport performs configured network access; stdio transport starts a configured process and may receive environment values. Secrets are not copied into canonical adapter metadata or default persistent invocation audit events.
- **Required for baseline:** no; base/native capability operation and core imports must work without the MCP extra.
- **Recurring paid service required:** no.
- **Update/review method:** explicit pinned-version update; review official release/security/licensing changes; run real stdio integration, stable official protocol conformance, core optionality architecture tests and full repository CI.
- **Exit/replacement strategy:** remove/replace `adapters.mcp_sdk` and satisfy the small platform-owned `MCPClient` protocol with another transport implementation; no agent/task or persisted-data migration is required.
- **ADR:** none required for the SDK choice; the canonical architecture explicitly treats MCP as an optional adapter.
- **Adoption review:** `docs/upstream/MCP_PYTHON_SDK_ADOPTION.md`.

### Model Context Protocol Conformance Test Suite

- **Purpose:** official wire-level MCP protocol conformance evidence for compatibility claims that cannot be established by platform-internal integration tests alone.
- **Status:** approved for test/evidence integration through #731; not a runtime dependency or canonical protocol authority.
- **Integration category/categories:** protocol/specification integration; development/test tooling.
- **Canonical upstream repository:** `https://github.com/modelcontextprotocol/conformance`.
- **Pinned version/tag/commit or deployed revision:** stable claimed track `v0.1.16` / `21a9a2febd7100d7c17ac1021ee7f2ed9f66a1e0`; prerelease informational track `0.2.0-alpha.11` / `a983ba93c91e0bb31d0b6849eeb52f0ad1083107`.
- **Verified license:** MIT.
- **License verification date:** 2026-09-11.
- **Last review date:** 2026-09-11.
- **Platform adapter/boundary:** test/evidence-only code in `conformance/mcp/`, `scripts/ci/mcp_protocol_conformance.py`, `scripts/ci/mcp_conformance_client.py` and `ai_multi_agent_platform.conformance.mcp_protocol`; canonical Capability/Task/Run contracts remain independent.
- **Local source path:** none; the official repository is checked out only into `.upstream/mcp-conformance` in CI/developer environments.
- **Source origin/path:** no upstream source is copied or vendored; exact reviewed commits are checked out and built from their upstream lockfile.
- **Modified locally:** no.
- **Required notices / attribution:** the temporary upstream checkout retains its MIT license/package metadata; no copied-source notice is required in this repository.
- **Known compatibility constraints:** the stable production claim is intentionally limited to the tested `2025-11-25` client/tool Streamable-HTTP profile. The `2026-07-28` stateless profile is implemented and exercised against the exact pinned prerelease official suite, but remains unclaimed/non-gating until a deliberate promotion decision after upstream stability/evidence review. Existing real STDIO coverage is platform/transport integration evidence, not relabeled official HTTP-runner protocol evidence. The platform currently exposes no MCP server profile and therefore makes no server-conformance claim.
- **Security/deployment/resource constraints:** execute only exact reviewed suite commits; fixtures use local processes/localhost and require no production credentials, hosted provider or GPU. Node.js/npm are CI/developer-only prerequisites.
- **Required for baseline:** no; native/reference capabilities and production runtime remain MCP-conformance-suite independent.
- **Recurring paid service required:** no.
- **Update/review method:** explicit #42-style pin update PR; re-review suite release/spec/scenario/license changes, run protocol and platform conformance separately, and never promote an informational revision merely by changing metadata.
- **Exit/replacement strategy:** remove the conformance checkout/workflow/evidence integration; runtime adapters, canonical contracts and persisted application data require no migration.
- **ADR:** none required because canonical runtime architecture is unchanged.
- **Provenance:** `upstream/mcp-conformance.yaml`.
- **Adoption review:** `docs/upstream/MCP_CONFORMANCE_ADOPTION.md`.

### LiteLLM

- **Purpose:** optional model-gateway compatibility layer for in-process model calls or a separately deployed OpenAI-compatible proxy, behind the platform-owned `ModelProvider` and `ModelRouter` boundaries.
- **Status:** integrated through #11.
- **Integration category/categories:** optional adapter/library dependency; optional external service.
- **Canonical upstream repository:** `https://github.com/BerriAI/litellm`.
- **Pinned version/tag/commit or deployed revision:** `v1.115.1` / `e52bd401869cea105660e70d5232ea2a9219e33a`.
- **Verified license:** MIT for content outside `litellm/enterprise/`; that directory is separately licensed and excluded from the standard wheel and integration scope.
- **License verification date:** 2026-12-30.
- **Last review date:** 2026-12-30.
- **Platform adapter/boundary:** `ai_multi_agent_platform.adapters.litellm.LiteLLMModelProvider` implements the canonical `ModelProvider`; proxy mode reuses the existing OpenAI-compatible provider transport. The platform `ModelRouter` remains authoritative for canonical routing policy.
- **Local source path:** `src/ai_multi_agent_platform/adapters/litellm.py` contains platform-owned adapter code only.
- **Source origin/path:** no LiteLLM source is copied; library mode uses the pinned PyPI dependency and proxy mode targets a separately deployed service.
- **Modified locally:** no upstream source is vendored or modified.
- **Required notices / attribution:** installed packages retain upstream license metadata. Do not copy or vendor `enterprise/` under the MIT assumption; any future source redistribution requires a new license/notices review.
- **Known compatibility constraints:** platform Python >=3.12; LiteLLM `1.115.1` is the explicit SDK compatibility target. Canonical model IDs remain platform-owned and map to LiteLLM/native model strings only inside adapter configuration. Baseline library mode uses direct `acompletion` and intentionally does not enable a second hidden routing/fallback layer.
- **Security/deployment/resource constraints:** credential values are resolved from environment-variable references and are not exposed through canonical metadata. Proxy authentication does not replace platform authentication/authorization. No LiteLLM telemetry callbacks are enabled by the baseline adapter. Resource and GPU requirements depend on the selected downstream endpoint, not on platform core.
- **Required for baseline:** no; core imports, model contracts, reference routing and baseline tests must work without the package or proxy installed.
- **Recurring paid service required:** no; local/self-hosted endpoints are explicitly supported and covered by configuration/tests.
- **Update/review method:** explicit pinned-version update PR; verify the tag/commit and license boundary, review release/security notes and SDK/proxy compatibility, then run baseline CI without LiteLLM, the isolated LiteLLM compatibility job, adapter contract tests and the real local OpenAI-compatible HTTP fixture.
- **Exit/replacement strategy:** remove the optional dependency, adapter/configuration and any separately deployed proxy. Canonical Agents, Tasks, model configuration IDs and `ModelRouter` policy remain valid and can target another `ModelProvider` implementation.
- **ADR:** none required; LiteLLM is deliberately subordinate to the canonical model architecture and is not allowed to redefine routing ownership.
- **Provenance:** `upstream/litellm.yaml`.
- **Adoption/mapping review:** `docs/integrations/LITELLM_ADAPTER.md`.

### NousResearch Hermes Agent

- **Purpose:** optional production-oriented orchestration/planning runtime behind the platform-owned `Orchestrator` and `AgentOrchestratorMapper` boundaries.
- **Status:** integrated through #8; v0.21.2 compatibility and reliability validated through #959.
- **Integration category/categories:** optional external service; orchestrator adapter integration.
- **Canonical upstream repository:** `https://github.com/NousResearch/hermes-agent`.
- **Pinned version/tag/commit or deployed revision:** Hermes Agent v0.21.2 / tag `v2026.9.11` / `939e45c91d751fadd94dcd1b873ac3cb44846213`.
- **Verified license:** MIT.
- **License verification date:** 2026-09-11.
- **Last review date:** 2026-09-13.
- **Platform adapter/boundary:** `ai_multi_agent_platform.adapters.hermes.HermesOrchestrator` implements the canonical `Orchestrator`; `HermesAgentMapper` implements the platform-owned Agent/Team mapping seam. The baseline transport is the separately deployed Hermes API server `/v1/runs` surface.
- **Local source path:** `src/ai_multi_agent_platform/adapters/hermes.py` contains platform-owned adapter code only; no Hermes source is vendored.
- **Source origin/path:** no upstream source is copied. Compatibility is pinned to the documented API-server run/status/stop/health surface at the revision above.
- **Modified locally:** no upstream source is vendored or modified in this repository.
- **Required notices / attribution:** the external Hermes deployment retains upstream MIT licensing. Preserve the upstream MIT notice if substantial Hermes source is ever copied locally.
- **Known compatibility constraints:** the baseline adapter depends only on the pinned HTTP JSON contract. Canonical Task/Run/Agent/Team/Plan/Step identity and lifecycle remain platform-owned; Hermes run/session IDs stay namespaced adapter metadata. Agent model/capability mappings are explicit and fail closed. Hermes approval state is not canonical approval state and is not auto-approved by the adapter.
- **Security/deployment/resource constraints:** Hermes is an optional separately deployed service. API credentials are resolved from the configured environment/secret reference and are not stored in canonical metadata. Network exposure, model/runtime resource needs, tool execution and Hermes-side sandboxing remain deployment concerns and do not weaken platform authorization policy.
- **Required for baseline:** no; core/reference startup, orchestration contracts, reference execution and ordinary CI must remain Hermes-independent.
- **Recurring paid service required:** no; Hermes and compatible model endpoints may be self-hosted/local.
- **Update/review method:** explicit pinned-revision update PR; re-check license, API-server `/v1/runs`/status/stop/approval/capabilities/health contracts and security/auth/profile behavior; update provenance/mapping docs; run adapter contracts, real pinned-Hermes compatibility coverage, the Hermes + non-Hermes-executor E2E path and full repository CI.
- **Exit/replacement strategy:** remove the Hermes adapter/configuration and external service, then select another canonical `Orchestrator`/Agent mapper. No canonical Task/Run/Agent/Team/Plan/Event migration is required.
- **ADR:** none required while Hermes remains a subordinate optional adapter; any proposal to move canonical lifecycle/domain/approval ownership into Hermes requires explicit architecture review.
- **Provenance:** `upstream/hermes-agent.yaml`.
- **Adoption/mapping review:** `docs/upstream/HERMES_AGENT_ADOPTION.md`, `docs/upstream/HERMES_AGENT_V0_21_1_VALIDATION.md` (rollback baseline), `docs/upstream/HERMES_AGENT_V0_21_2_VALIDATION.md` and `docs/integrations/HERMES_ADAPTER.md`.

### NVIDIA SkillSpector

- **Purpose:** optional static pre-install security evidence for third-party Skill review.
- **Status:** integrated through #868 as an optional advisory provider.
- **Integration category/categories:** optional adapter; security review tooling; pre-install evidence provider.
- **Canonical upstream repository:** `https://github.com/NVIDIA/SkillSpector`.
- **Pinned version/tag/commit or deployed revision:** `2.11.2` / `69dcdfb74487d361ba4c811d088cfdea2ff3a9dc`.
- **Verified license:** Apache-2.0.
- **License verification date:** 2026-09-12.
- **Last review date:** 2026-09-12.
- **Platform adapter/boundary:** `ai_multi_agent_platform.adapters.skillspector.SkillSpectorSecurityEvidenceProvider` implements the platform-owned `SecurityEvidenceProvider`; `SecurityEvidence` remains platform-owned and scanner-native recommendations never become canonical trust or Approval state.
- **Local source path:** `src/ai_multi_agent_platform/adapters/skillspector.py` plus the platform-owned production package under `providers/skillspector/`; no upstream source is vendored in the repository.
- **Source origin/path:** CI checks out the exact reviewed upstream revision for verification/build input; the production image copies the pinned upstream package source into the isolated image without modifying it.
- **Modified locally:** no upstream source is modified; adapter, lock files, policy/config and container recipe are platform-owned.
- **Required notices / attribution:** preserve the upstream Apache-2.0 license/notice obligations for any redistributed upstream source or image containing it. Verified license identity is recorded in `providers/skillspector/provider-lock.json`.
- **Known compatibility constraints:** only SkillSpector `2.11.2` at the pinned revision and mode `static_no_llm_network_none` are approved. LLM-assisted/provider-backed scanning is outside #868 and requires a separate evaluation/security decision.
- **Security/deployment/resource constraints:** container-only scan; `--network=none`; `--no-llm`; read-only candidate/root; dropped capabilities; `no-new-privileges`; bounded CPU/RAM/PID/tmpfs; credential-free environment allowlist; local digest-bound staged candidates only. Timeout/crash/malformed or partial output/raw-report retention failure fails closed to degraded evidence. Docker or Podman is required only when this optional provider is enabled.
- **Required for baseline:** no.
- **Recurring paid service required:** no.
- **Update/review method:** explicit pin-update PR; reverify version/revision/license and dependency/container drift, rebuild the locked production image, rerun the #800 deterministic 15-fixture × 3 corpus plus #868 negative-path tests, review limitations, update provenance/adoption records and require full repository CI plus the SkillSpector evaluation workflow to pass.
- **Exit/replacement strategy:** disable/unregister and remove the optional adapter/image package while retaining immutable historical `SecurityEvidence`; another provider can implement the platform-owned evidence seam without canonical Skill/Approval/Task/Run migration.
- **ADR:** none required while SkillSpector remains a subordinate optional evidence provider and cannot own canonical trust or Approval state.
- **Provenance:** `upstream/skillspector.yaml`, `providers/skillspector/provider-lock.json`.
- **Adoption review:** `docs/upstream/SKILLSPECTOR_ADOPTION.md`.
- **Security/operations review:** `docs/security/SKILLSPECTOR_SECURITY_EVIDENCE.md`.

### ScoreSymphony AI-Agent-VPS Forge subsystem — historical

- **Purpose:** historical provenance for the former execution-only Forge compatibility runtime and for workspace, idempotency, recovery and event reuse decisions originally evaluated under issue #9.
- **Status:** removed under #991 after the #889 reference golden path and #46 backend-neutral conformance gates passed. The legacy full Forge Task/Project application was never integrated.
- **Integration category/categories:** removed adapter integration; historical external runtime; reference-only influence.
- **Canonical upstream repository:** `https://github.com/ScoreSymphony/AI-Agent-VPS`.
- **Pinned version/tag/commit or deployed revision:** final reviewed executable revision `00b821bc94767865457814bf282982ca242a2e10`; retained for provenance only, not as a current compatibility pin.
- **Verified license:** MIT.
- **License verification date:** 2026-09-03.
- **Last review date:** 2026-09-13.
- **Platform adapter/boundary:** no active Forge adapter remains. The former `ForgeExecutor`, `ForgeHttpClient`, `forge-executor-sidecar/v1` CI lane and maintained #46 Forge evidence were removed under #991. The canonical `Executor`, Task/Run/Step identity and lifecycle remain platform-owned.
- **Local source path:** none. The former platform-owned `src/ai_multi_agent_platform/adapters/forge.py` and `src/ai_multi_agent_platform/adapters/forge_http.py` were removed under #991; no upstream Forge source is copied into this repository.
- **Source origin/path:** historical runtime source was `core/forge/crates/executor-sidecar`, reusing `core/forge/crates/executors`, `cli-adapters`, `git` and `api-types`; behavior/specification review also covered domain-event, recovery, task-dispatch, workspace and legacy API code.
- **Modified locally:** no upstream source was vendored or modified in this repository.
- **Required notices / attribution:** no copied-source notice is required because no upstream source is vendored here. Preserve MIT notices if substantial Forge source is ever copied locally in a future, separately reviewed integration.
- **Known compatibility constraints:** no current Forge compatibility claim exists. Historical backend-private Forge IDs remain non-canonical metadata and may remain in portability validation only to reject or sanitize old state. Any future reintroduction requires a new adoption/support decision rather than reusing this historical pin as an implicit compatibility claim.
- **Security/deployment/resource constraints:** no Forge sidecar is started, configured or required by current deployment profiles. Historical sidecar security observations remain in #9/#991 audit material only.
- **Required for baseline:** no.
- **Recurring paid service required:** no.
- **Update/review method:** historical record only; routine upstream Forge changes do not update this pin. Any future reintroduction requires fresh license/security/protocol review plus current executor-contract and conformance evidence.
- **Exit/replacement strategy:** completed under #991. `ReferenceExecutor` remains the baseline and canonical Task/Run/Event/Workspace state required no migration because Forge never owned it.
- **ADR:** `docs/adr/0013-deprecate-forge-execution-adapter-pending-removal-gates.md`.
- **Provenance:** `upstream/forge-ai-agent-vps.yaml` (`status: removed`).
- **Completion audit:** `docs/FORGE_REUSE_AUDIT.md` and `docs/integrations/FORGE_RETENTION_DECISION.md`.

### PostgreSQL

- **Purpose:** optional self-hosted transactional coordination authority for the multi-instance Control Plane HA reference profile in #566.
- **Status:** approved for the #566 coordination slice; becomes integrated when the corresponding adapter PR merges.
- **Integration category/categories:** optional external self-hosted service; adapter integration.
- **Canonical upstream repository:** `https://github.com/postgres/postgres`.
- **Pinned version/tag/commit or deployed revision:** `18.6`.
- **Verified license:** PostgreSQL License (permissive BSD-like).
- **License verification date:** 2026-09-13.
- **Last review date:** 2026-09-13.
- **Platform adapter/boundary:** `ai_multi_agent_platform.distributed.postgres_control_plane_coordination.PostgresCoordinationProvider` implements the platform-owned Control Plane HA coordination contract; PostgreSQL does not own canonical Task/Run/Agent identity or lifecycle.
- **Local source path:** none; PostgreSQL is separately deployed and no server source is vendored.
- **Source origin/path:** no upstream source copied into this repository.
- **Modified locally:** no.
- **Required notices / attribution:** the separately deployed service retains its upstream license metadata; no server source/NOTICE material is redistributed by this repository.
- **Known compatibility constraints:** PostgreSQL `18.6` is the initial reviewed compatibility target. Broader server-version claims require retained compatibility evidence. The adapter uses transactions, row locks, `TIMESTAMPTZ`, `clock_timestamp()` and `ON CONFLICT`.
- **Security/deployment/resource constraints:** endpoint must be private/authenticated by default; non-loopback traffic follows #36/#43 TLS/service-identity requirements; DSNs/credentials remain deployment secrets and are excluded from canonical state/error text. Schema bootstrap precedes runtime leadership operations.
- **Required for baseline:** no; #39 single-node operation and ordinary platform imports remain PostgreSQL-independent.
- **Recurring paid service required:** no; the reference path is self-hostable.
- **Update/review method:** explicit compatibility update PR; re-review release/security/license changes and run deterministic adapter tests, the real process-boundary PostgreSQL acceptance and full repository CI.
- **Exit/replacement strategy:** replace this adapter with another `CoordinationProvider` after a safe leaderless/reconciled transition. Canonical Task/Run/Agent state requires no coordination-table migration.
- **ADR:** `docs/adr/0009-control-plane-active-passive-high-availability.md`.
- **Provenance:** `upstream/postgresql-ha-coordination.yaml`.
- **Adoption review:** `docs/upstream/POSTGRES_HA_COORDINATION_ADOPTION.md`.

### Psycopg 3

- **Purpose:** optional Python PostgreSQL transport used only by the #566 PostgreSQL `CoordinationProvider` adapter.
- **Status:** approved for the #566 coordination slice; becomes integrated when the corresponding adapter PR merges.
- **Integration category/categories:** optional library dependency; adapter integration.
- **Canonical upstream repository:** `https://github.com/psycopg/psycopg`.
- **Pinned version/tag/commit or deployed revision:** `3.3.11`.
- **Verified license:** LGPL-3.0-only.
- **License verification date:** 2026-12-30.
- **Last review date:** 2026-12-30.
- **Platform adapter/boundary:** private connection transport inside `ai_multi_agent_platform.distributed.postgres_control_plane_coordination.PostgresCoordinationProvider`; no Psycopg types appear in canonical contracts.
- **Local source path:** none; normal optional package dependency only.
- **Source origin/path:** no Psycopg source copied or vendored into this repository.
- **Modified locally:** no.
- **Required notices / attribution:** the installed dependency retains its upstream package/license metadata; no Psycopg source is redistributed by this repository.
- **Known compatibility constraints:** platform Python >=3.12; reviewed Psycopg release `3.3.11`; the selected pure `psycopg` package requires an available PostgreSQL client library (`libpq`). The improved interrupted-query termination behavior requires libpq >=17; older client-library versions do not gain that improvement.
- **Security/deployment/resource constraints:** installed only through the optional `ha-postgres` extra. Backend/driver failures are translated at the adapter boundary so raw DSNs/driver exception text do not become canonical coordination errors.
- **Required for baseline:** no; normal platform imports and #39 single-node operation do not install or eagerly import Psycopg.
- **Recurring paid service required:** no.
- **Update/review method:** explicit pinned dependency update; re-review license/security/API changes and run deterministic adapter tests, real PostgreSQL integration and full repository CI.
- **Exit/replacement strategy:** remove the optional dependency and replace the private connection implementation while preserving the platform-owned coordination contract.
- **ADR:** none required for the driver choice; PostgreSQL itself remains a replaceable adapter backend.
- **Provenance:** `upstream/psycopg-ha-coordination.yaml`; tag `3.3.11` resolves to commit `96b0d4b07a059950d5ee211225c8847b3fe62c3a`.
- **Adoption review:** `docs/upstream/POSTGRES_HA_COORDINATION_ADOPTION.md`.

### Expo / React Native mobile client runtime

- **Purpose:** optional Android/iOS northbound client for canonical Control Plane monitoring and human-attention workflows.
- **Status:** integrated through #1240.
- **Integration category/categories:** library dependency; optional client build/runtime.
- **Canonical upstream repository:** `https://github.com/expo/expo` and `https://github.com/facebook/react-native`.
- **Pinned version/tag/commit or deployed revision:** Expo `58.0.22`; React Native `0.88.1`; React `19.3.0`; `expo-secure-store` `58.0.3`; `expo-camera` `58.0.14`.
- **Verified license:** MIT.
- **License verification date:** 2026-11-12.
- **Last review date:** 2026-11-12.
- **Platform adapter/boundary:** optional `mobile/` application consuming only public `/api/v1` Control Plane resources/commands.
- **Local source path:** none for upstream source; `mobile/` contains project-owned client code only.
- **Source origin/path:** no upstream source copied, vendored, forked or selectively ported.
- **Modified locally:** no upstream source modifications.
- **Required notices / attribution:** installed packages retain their own package/license metadata; no vendored upstream notice bundle is required.
- **Known compatibility constraints:** Expo SDK 58 stable line; React Native 0.88.1; React 19.3.0; Android 7+; iOS 16.4+; Android compile SDK 37 and target SDK 36.
- **Security/deployment/resource constraints:** remote Control Plane URLs require TLS; bearer credentials are stored through `expo-secure-store`; `node-forge` is overridden to patched 1.4.3 in the committed lockfile; no server port/database/GPU/paid service is introduced.
- **Required for baseline:** no.
- **Recurring paid service required:** no.
- **Update/review method:** explicit dependency update PR; review Expo/React Native release/security notes and run mobile typecheck/tests/config plus Android/iOS export smoke.
- **Exit/replacement strategy:** replace the mobile implementation behind the unchanged public Control Plane; canonical platform state requires no migration.
- **ADR:** `docs/adr/0016-optional-mobile-control-plane-client.md`.
- **Provenance:** `upstream/expo-mobile-client.yaml`; Expo tag `expo@58.0.22` resolves to commit `004bfc41cfd82784da23450101015717c5da74e6`.
- **Adoption review:** `docs/upstream/EXPO_MOBILE_CLIENT_ADOPTION.md`.

## Current direct build/development dependencies

These packages are third-party software already declared by `pyproject.toml`. Packages promoted to required or architecture-significant production use must also appear in the registry above when required by `LICENSE_POLICY.md`.

| Package | Role | Manifest constraint | Canonical upstream | License reviewed | Architecture-significant now? |
| --- | --- | --- | --- | --- | --- |
| setuptools | build backend requirement | `>=75` | `https://github.com/pypa/setuptools` | MIT (2026-09-02) | no |
| wheel | build requirement | unbounded in build-system manifest | `https://github.com/pypa/wheel` | MIT (2026-09-02) | no |
| build | development build tool | `>=1.2,<2` | `https://github.com/pypa/build` | MIT (2026-09-02) | no |
| jsonschema | runtime capability schema validation | `==4.26.0` | `https://github.com/python-jsonschema/jsonschema` | MIT (2026-09-02) | yes; integrated for #12 |
| tzdata | Windows runtime IANA time-zone data fallback for `zoneinfo` | `==2026.6; platform_system == 'Windows'` | `https://github.com/python/tzdata` | Apache-2.0 (2026-09-16) | yes; required only for supported Windows baseline |
| mcp | optional MCP transport + CI integration coverage | `==2.4.1` | `https://github.com/modelcontextprotocol/python-sdk` | MIT (2026-09-14) | yes; optional adapter recorded above |
| litellm | optional model gateway SDK / proxy compatibility target | `==1.115.1` | `https://github.com/BerriAI/litellm` | MIT outside `litellm/enterprise/`; separately licensed directory excluded from standard wheel (2026-12-30) | yes; optional adapter recorded above |
| uvicorn | optional ASGI server for HTTP API | `>=0.35,<1` | `https://github.com/encode/uvicorn` | BSD-3-Clause (2026-09-02) | no |
| psycopg | optional PostgreSQL HA coordination transport | `==3.3.11` | `https://github.com/psycopg/psycopg` | LGPL-3.0-only (2026-09-13) | yes; optional adapter recorded above |
| pytest | test runner | `>=8.3,<10` | `https://github.com/pytest-dev/pytest` | MIT (2026-09-02) | no |
| ruff | linting | `>=0.12,<1` | `https://github.com/astral-sh/ruff` | MIT (2026-09-02) | no |
| mypy | static type checking | `>=1.17,<3` | `https://github.com/python/mypy` | MIT (2026-09-02) | no |

The manifest currently uses version constraints rather than a repository lockfile for most packages, so exact resolved tool versions are environment-dependent. Governed production dependencies are pinned where required; release evidence records both the concrete resolved Python environment and the declared runtime requirements without evaluating PEP 508 environment markers, so platform-conditional pins remain visible. Transitive packages still resolve from upstream metadata until a repository-wide lock/reproducible-build policy is introduced.

## Architecture-upstream entry template

```text
### <Component name>
- Purpose:
- Status: candidate | approved | integrated | deprecated | removed
- Integration category/categories:
- Canonical upstream repository:
- Pinned version/tag/commit or deployed revision:
- Verified license:
- License verification date:
- Last review date:
- Platform adapter/boundary:
- Local source path:
- Source origin/path:
- Modified locally: yes/no
- Required notices / attribution:
- Known compatibility constraints:
- Security/deployment/resource constraints:
- Required for baseline: yes/no
- Recurring paid service required: yes/no
- Update/review method:
- Exit/replacement strategy:
- ADR:
- Notes:
```

## Status semantics

- **Candidate**: under consideration; not approved for implementation.
- **Approved**: provenance, compatibility, architecture, and licensing reviewed; implementation may proceed.
- **Integrated**: implementation merged and inventory/provenance complete.
- **Deprecated**: still present but scheduled for replacement/removal.
- **Removed**: no longer used by the platform; retained as historical provenance when useful.

## Review expectations by integration type

- External services, forks, vendored source, selective ports, and strategically important dependencies must define an active review/update method.
- Reference-only influences do not require source synchronization, but architecture-significant influence belongs in an ADR or design record.
- Adapter integrations must identify the platform-owned boundary and relevant contract tests.
- Architecture-significant upstream changes must use explicit review and may not silently redefine canonical platform contracts.

## Adoption and validation

Before an upstream becomes approved, use `docs/UPSTREAM_ADOPTION_CHECKLIST.md`.

Policy behavior is exercised by `docs/UPSTREAM_POLICY_VALIDATION.md` using multiple integration models. Those examples are not registry entries and do not constitute integration approval.