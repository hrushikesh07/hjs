// app.js
import { h, render, Component } from './main.js';

// Functional component
function Hello(props) {
  return h(
    'div',
    null,
    h('h2', null, 'Hello ', props.name),
    h('p', null, 'A tiny framework demo')
  );
}

// Class component with state
class Counter extends Component {
  constructor(props) {
    super(props);
    this.state = { n: 0, todos: ['Learn JS', 'Build UI'] };
  }
  increment() {
    this.setState({ n: this.state.n + 1 });
  }
  addTodo(text) {
    this.setState({ todos: [...this.state.todos, text] });
  }
  render() {
    return h(
      'div',
      null,
      h(Hello, { name: this.props.name }),
      h(
        'div',
        null,
        h('p', null, 'Count: ', String(this.state.n)),
        h('button', { onClick: () => this.increment() }, 'Increment')
      ),
      h('hr'),
      h(
        'div',
        null,
        h('h3', null, 'Todos'),
        h('ul', null, ...this.state.todos.map((t) => h('li', null, t))),
        h('input', { id: 'todoInput', placeholder: 'New todo' }),
        h(
          'button',
          {
            onClick: () => {
              const v = document.getElementById('todoInput');
              if (v && v.value) {
                this.addTodo(v.value);
                v.value = '';
              }
            },
          },
          'Add'
        )
      )
    );
  }
}

// mount
const app = h('div', null, h(Counter, { name: 'Hrushikesh' }));
render(app, document.getElementById('root'));
