---
title: How we work
decision: confirmed
updated: 2026-12-19
---

# How we work

> Up: [Process](README.md) · Related: [Agent rules](agent-rules.md), [Plan](../plan/README.md)

## Running the app

- **Frontend:** in `frontend/`, run `npm install`, then `npm run dev`. Other commands are in the [frontend README](../../frontend/README.md).
- **Backend:** see the [backend README](../../backend/README.md).
- **Data:** the prototype keeps everything in the browser. It does not use the backend yet, and its logins are demo only.

## Planning with OpenSpec

`/opsx:explore` to think something through, `/opsx:propose` to write the plan, `/opsx:apply` to build it. This needs the `openspec` command, installed with `npm install -g @fission-ai/openspec`. Plans live in `openspec/changes/`.

## Skills

Project skills are in `.claude/skills/`: Ponytail keeps code simple, and Impeccable is for interface design.

## Sharing work

Use a feature branch and a pull request to `main`. Others only see a change once it is in `main`.
