---
title: "Local office AI and storage stack overview"
date: "2027-01-08"
updated: "2026-12-27"
category: offerings
summary: "Four office-stack pillars: local AI, private file storage, local virtual servers, and a security/backup foundation. Package figures remain illustrative until an audit."
status: available
pinned: false
draft: false
related: "from-datacenter-back-to-office-2027"
cta: "/go-local#packages"
---

# Local office AI and storage stack overview

An office stack is a set of pillars, not a single box. The right size depends on staff count, file volume, and whether private AI is actually needed. The packages on [Go Local](/go-local#packages) are illustrative. Audit, Storage & VM Box, and Local AI Full Stack are project starting ranges. Managed Care is an illustrative monthly retainer. Final scope comes after an audit.

## Pillar 1 — Private file storage

A NAS or small office server holds the folders people already share. Permissions follow job roles. Staff should not keep the only copy of a customer file on a laptop desktop. Typical building blocks include TrueNAS or equivalent storage on Dell or HPE class hardware.

## Pillar 2 — Local virtual servers

Line-of-business apps can run as virtual machines in the office instead of another rented cloud VM. A usual pattern is Proxmox with Ubuntu guests, and Docker where an app needs it.

## Pillar 3 — Security and backup foundation

Working files and backups must be separate. A useful pattern is a local backup plus an off-site or offline copy. Remote access needs named accounts that can be revoked. Office servers need a UPS sized for a clean shutdown. We ask when a restore was last tested. An untested backup is a hope, not a plan.

## Pillar 4 — Optional private AI

Some offices want drafting or search over their own documents without sending those files to a public AI seat. That can be a local model on suitable hardware, with cloud models kept as an optional fallback. Private AI is optional. Many offices should fix storage and backups first.

## Care after handover

Hardware fails. Disks fill up. Staff change. Managed Care is the monthly retainer for backup checks and a person to call. Calculator care amounts are planning figures, not a quote.

## What we will not claim

- We will not invent client names, testimonials, or new benchmark numbers.
- We will not treat calculator savings as guaranteed.
- We will not claim that local hosting equals PDPA compliance.

If this layering matches a problem in your office, start with [Go Local](/go-local) or [book an audit](/contact?topic=go-local).
