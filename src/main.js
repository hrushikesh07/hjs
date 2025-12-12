// mini-framework.js
// Minimal VDOM + component system

export function h(type, props = {}, ...children) {
  props = props || {};
  const flat = children
    .flat()
    .map((c) => (typeof c === 'object' ? c : createText(c)));
  return { type, props, children: flat };
}

function createText(text) {
  return {
    type: 'TEXT_ELEMENT',
    props: { nodeValue: String(text) },
    children: [],
  };
}

function createDom(vnode) {
  const dom =
    vnode.type === 'TEXT_ELEMENT'
      ? document.createTextNode('')
      : typeof vnode.type === 'string'
      ? document.createElement(vnode.type)
      : null;

  updateDom(dom, {}, vnode.props || {});
  return dom;
}

const isEvent = (k) => k.startsWith('on');
const isProp = (k) => k !== 'children' && !isEvent(k);

function updateDom(dom, prevProps, nextProps) {
  // remove old events
  Object.keys(prevProps).forEach((name) => {
    if (isEvent(name) && !(name in nextProps)) {
      dom.removeEventListener(name.toLowerCase().substring(2), prevProps[name]);
    }
  });

  // remove old props
  Object.keys(prevProps).forEach((name) => {
    if (isProp(name) && !(name in nextProps)) {
      dom[name] = '';
      dom.removeAttribute(name);
    }
  });

  // set new props
  Object.keys(nextProps).forEach((name) => {
    if (isEvent(name)) {
      const eventName = name.toLowerCase().substring(2);
      dom.addEventListener(eventName, nextProps[name]);
    } else if (isProp(name)) {
      try {
        dom[name] = nextProps[name];
      } catch (e) {
        dom.setAttribute(name, nextProps[name]);
      }
    }
  });
}

function mount(vnode, container) {
  const dom = createDom(vnode);
  vnode._dom = dom;

  // functional or class component handling
  if (typeof vnode.type === 'function') {
    // should not reach here — components are resolved before mount in renderTree
  }

  vnode.children.forEach((child) => {
    mount(child, dom);
  });

  container.appendChild(dom);
  return dom;
}

// Simple diff/patch (replace if types differ, update props if same tag)
function patch(parent, oldVNode, newVNode) {
  if (!oldVNode) {
    mount(newVNode, parent);
    return;
  }
  if (!newVNode) {
    if (oldVNode._dom) parent.removeChild(oldVNode._dom);
    return;
  }
  // component or function
  if (typeof newVNode.type === 'function') {
    reconcileComponent(parent, oldVNode, newVNode);
    return;
  }
  if (oldVNode.type !== newVNode.type) {
    // replace
    const newDom = createDom(newVNode);
    parent.replaceChild(newDom, oldVNode._dom);
    newVNode._dom = newDom;
    newVNode.children.forEach((c) => mount(c, newDom));
    return;
  }

  // same type: update DOM props and reconcile children
  updateDom(oldVNode._dom, oldVNode.props || {}, newVNode.props || {});
  newVNode._dom = oldVNode._dom;

  // reconcile children by index (simple)
  const max = Math.max(oldVNode.children.length, newVNode.children.length);
  for (let i = 0; i < max; i++) {
    patch(oldVNode._dom, oldVNode.children[i], newVNode.children[i]);
  }
}

// Component base class
export class Component {
  constructor(props = {}) {
    this.props = props;
    this.state = {};
    this.__vnode = null;
    this.__parent = null;
  }
  setState(partial) {
    this.state = Object.assign({}, this.state, partial);
    this._update();
  }
  // internal: mount and update
  _mount(parent) {
    this.__parent = parent;
    this.__vnode = this.render();
    const resolved = resolveVNode(this.__vnode, this);
    mount(resolved, parent);
    this.__rendered = resolved;
  }
  _update() {
    const newVNode = this.render();
    const resolved = resolveVNode(newVNode, this);
    patch(this.__parent, this.__rendered, resolved);
    this.__rendered = resolved;
    this.__vnode = newVNode;
  }
  // override
  render() {
    return null;
  }
}

// Resolve functional or class component into a vnode tree (instantiating components)
function resolveVNode(vnode, parentComponent = null) {
  if (vnode == null) return null;
  if (typeof vnode.type === 'function') {
    // Class component?
    const Type = vnode.type;
    if (Type.prototype && Type.prototype.render) {
      // class
      let instance = vnode._instance;
      if (!instance) {
        instance = new Type(vnode.props || {});
        vnode._instance = instance;
      } else {
        instance.props = vnode.props || {};
      }
      // mount/render returns a vnode
      const out = instance.render();
      const resolved = resolveVNode(out, instance);
      // attach _parent and dom mapping
      resolved._component = instance;
      instance.__rendered = resolved;
      instance.__vnode = vnode;
      return resolved;
    } else {
      // functional component
      const out = Type(vnode.props || {});
      return resolveVNode(out, parentComponent);
    }
  }

  // primitive vnode: return a shallow clone so we can attach dom reference
  return {
    type: vnode.type,
    props: vnode.props || {},
    children: (vnode.children || [])
      .map((c) => resolveVNode(c, parentComponent))
      .filter(Boolean),
  };
}

// Root render function: keeps old tree in container.__vnode
export function render(vnode, container) {
  const prev = container._vnode || null;
  const nextResolved = resolveVNode(vnode, null);
  if (!prev) {
    mount(nextResolved, container);
  } else {
    patch(container, prev, nextResolved);
  }
  container._vnode = nextResolved;
}
