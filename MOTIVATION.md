# QZ OpenCode Remote

## Motivation and Project Context

This document explains **why QZ OpenCode Remote was created**, what limitations of OpenCode it aims to solve, and the vision for the system.

The goal is not to replace OpenCode.
The goal is **to build a control layer around OpenCode** that enables more powerful, remote, and organized usage.

---

# 1. Context

OpenCode is an extremely powerful tool for running development agents directly on source code.

It enables:

* Running AI agents in local projects
* Modifying code
* Analyzing large repositories
* Executing complex tasks
* Working from CLI or web interface

However, when you start using OpenCode **intensively**, several operational limitations appear.

These limitations don't affect the OpenCode engine itself, but **how sessions and agents are managed**.

QZ OpenCode Remote exists to solve this problem.

---

# 2. Current Problems with OpenCode

## 2.1 Lack of Session Registry

OpenCode currently doesn't have a global system to list all active sessions.

If we run:

```bash
opencode web
```

OpenCode creates a **local runtime associated with the current workspace**.

The actual structure is typically:

```
workspace
 └─ runtime
      └─ session
           └─ agent
```

This means if we open multiple runtimes:

```
process A → session A
process B → session B
process C → session C
```

There's no command like:

```
opencode sessions
```

to list all active sessions.

This makes it difficult to:

* Know which agents are running
* Reconnect to sessions
* Manage multiple agents simultaneously

---

## 2.2 Lack of Attach to Sessions

Tools like:

* tmux
* zellij
* docker
* kubernetes

allow reconnecting to existing sessions.

Example:

```
tmux attach
docker attach
kubectl exec
```

OpenCode currently doesn't offer a strong equivalent mechanism:

```
opencode attach <session>
```

This means:

* Reconnecting to sessions is complicated
* Multiple runtimes can become orphaned
* Visibility into running agents is lost

---

## 2.3 Client Session Dependency

When using OpenCode Web:

```
opencode web
```

The architecture is approximately:

```
OpenCode runtime
        ↓
web server
        ↓
browser
```

The browser is simply a client.

If we close the tab:

* The runtime **usually keeps running**
* The agent **keeps working**

However, OpenCode doesn't provide clear tools to:

* Easily reconnect
* List sessions
* Identify active agents

---

## 2.4 Accidental Multiple Runtimes

It's very easy to end up with multiple OpenCode runtimes without realizing.

Example:

```
opencode web
opencode web
opencode web
```

Each command can start a new runtime.

Result:

```
runtime A
runtime B
runtime C
```

This produces:

* Duplicate sessions
* Unnecessary resource consumption
* Difficulty reconnecting to the correct sessions

---

## 2.5 Lack of Multi-Client Control

OpenCode doesn't yet have a robust system for multiple simultaneous clients.

Example:

* A browser
* Another terminal
* A remote client

If all interact with the same runtime, issues can appear:

* Duplicate prompts
* Mixed streams
* Conflicting confirmations

---

## 2.6 Lack of Simple Remote Access

Today OpenCode is primarily designed for:

* Local usage
* Terminal
* Local browser

But there's no simple solution for:

* Controlling OpenCode from a phone
* Continuing a session away from home
* Receiving notifications when an agent finishes

---

# 3. Real Cases That Motivate This Tool

In intensive agent workflow scenarios, you often want to do things like:

### Execute Long-Running Tasks

```
Refactor authentication module
Generate API endpoints
Write integration tests
```

and then **continue with other things**.

It would be ideal to:

* Start the task
* Leave home
* View progress from phone
* Respond to agent prompts

---

### Execute Multiple Agents Simultaneously

Example:

```
asistia/auth-refactor
hospeda-api/endpoints
hospeda-web/ui-cleanup
```

Without a central registry, managing this becomes complicated.

---

### Reconnect to Existing Sessions

If an agent is running, it should be possible to do:

```
attach asistia/auth-refactor
```

and continue interacting with it.

---

# 4. Project Vision

QZ OpenCode Remote introduces a **control layer on top of OpenCode**.

The proposed architecture is:

```
CLI
 ↓
Hub
 ↓
OpenCode runtimes
 ↓
Agents
```

The system adds:

* Session registry
* Intelligent attach
* Remote control
* Mobile UI
* Notifications

---

# 5. System Components

The system consists of three main parts.

### CLI

Tool to manage runtimes and sessions.

Examples:

```
qz-opencode up asistia/auth-ui
qz-opencode attach hospeda-api/endpoints
qz-opencode list
```

---

### Local Hub

Server that:

* Registers OpenCode instances
* Detects active sessions
* Exposes API
* Manages session lifecycle
* Enables reconnection

---

### Mobile Client (PWA)

A mobile-optimized interface that allows:

* Viewing sessions
* Sending prompts
* Viewing agent progress
* Receiving notifications

---

# 6. What Problems QZ OpenCode Remote Solves

The tool adds capabilities that OpenCode doesn't currently have.

### Session Registry

Allows viewing:

```
Sessions

• asistia/auth-ui
• hospeda-api/accommodations-endpoints
• hospeda-api/reviews-fix
```

---

### Attach to Sessions

Allows doing:

```
qz-opencode attach asistia/auth-ui
```

Without knowing:

* Ports
* URLs
* Process IDs

---

### Multi-Runtime Management

The system can map:

```
4101 → asistia
4102 → hospeda-api
4103 → hospeda-web
```

Preventing duplicate runtimes.

---

### Remote Control

Allows controlling OpenCode from a phone:

* Send prompts
* Approve actions
* View results

---

### Notifications

When an agent needs attention:

```
Agent requires permission
Task completed
Error occurred
```

The user receives a push notification.

---

# 7. Fundamental Principle

QZ OpenCode Remote follows a simple principle:

**Sessions should exist independently of the client.**

This means:

* Closing the browser doesn't stop the agent
* Closing the mobile app doesn't cancel the task
* Multiple clients can observe the same session

The OpenCode runtime remains the engine.

---

# 8. Project Philosophy

This project seeks to maintain three principles:

### Simplicity

Don't modify OpenCode.

Just add a control layer.

---

### Robustness

Sessions must survive:

* Browser closing
* Client disconnection
* Reconnections

---

### Extensibility

The system should be able to evolve to support:

* Multiple users
* Collaboration
* Advanced agent management

---

# 9. Expected Result

The final goal is to work with OpenCode in a much more flexible way.

Example of an ideal flow:

```
qz-opencode up asistia/auth-refactor
```

The agent starts working.

The user leaves home.

From the phone they can:

* View progress
* Respond to prompts
* Review results

When returning to the PC they can do:

```
qz-opencode attach asistia/auth-refactor
```

And continue exactly where they left off.

---

# 10. Conclusion

OpenCode is a powerful tool for running development agents.

However, when used intensively, operational needs appear that aren't resolved today.

QZ OpenCode Remote exists to fill that space:

* Manage sessions
* Reconnect to agents
* Control OpenCode remotely
* Improve usage experience with multiple agents

The tool doesn't replace OpenCode.

OpenCode's power remains the engine.

QZ OpenCode Remote simply builds **the control system that is missing around that engine**.
