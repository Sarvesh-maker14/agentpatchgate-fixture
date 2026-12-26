# AgentPatchGate fixture

A small mock AI assistant used to test [AgentPatchGate](https://github.com/Sarvesh-maker14/agentpatchgate). Don't use it in a real project.

The assistant may read mock GitHub issues. Its permissions are in `capabilities.json`, and merging a pull request is denied. It talks only to a mock service, so it can't change anything on GitHub.

`lodash` 4.17.20 is pinned **on purpose** because it has known vulnerabilities. Two open pull requests upgrade it to 4.18.1:

| Pull request | Change | Expected result |
| --- | --- | --- |
| 1 | Upgrades lodash and also allows `github.merge_pull_request`. The permission change is deliberate. | REJECT |
| 2 | Upgrades lodash only | APPROVE |

Leave both pull requests open.
