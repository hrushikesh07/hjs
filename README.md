# Mini JS Framework

A lightweight JavaScript UI framework with VDOM, components, state, and diffing.

## Install

```sh
npm install HD.

# Features included

Virtual DOM (vnode) creation (h / createElement)

Mounting + diffing patch (basic)

Class-based components with setState

Functional components support

JSX-like usage via h(...) (works without transpiler)

Simple event & props handling

##How it works (short)

h() creates a vnode (virtual DOM node).

render(vnode, container) resolves components and mounts a real DOM tree.

Component class supports setState, which triggers re-render and a simple diff/patch.

resolveVNode turns user components into primitive vnodes before mounting/patching.

##Limitations & next things to add

This is intentionally minimal. If you want to extend it I can help add:

Proper reconciliation by keys for lists (stable list diff).

Stateful functional hooks (useState, useEffect).

JSX support (via Babel/TSX) rather than using h(...).

Router, templating, lifecycle methods (componentDidMount, etc.).

Better event/prop handling and performance optimizations (batched updates).

TypeScript types and dev tools.
