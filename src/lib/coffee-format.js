import GithubSlugger from 'github-slugger';
import { marked } from 'marked';

// Use the same heading anchors as the Markdown file on GitHub.
export function parseCoffeeList(raw) {
  const slugs = new GithubSlugger();
  const coffees = [];
  let inventory = true;
  let coffee;
  for (const token of marked.lexer(raw)) {
    if (token.type === 'heading') {
      const id = slugs.slug(token.text);
      coffee = null;
      if (token.depth === 2) inventory = token.text.toLowerCase() === 'inventory';
      if (token.depth === 3) {
        coffee = { id, name: token.text, inventory };
        coffees.push(coffee);
      }
    } else if (coffee && token.type === 'list') {
      for (const item of token.items) {
        const field = item.text.match(/^([a-z]+):\s*(.+)$/i);
        if (field) coffee[field[1].toLowerCase()] = field[2].trim();
      }
    }
  }
  return coffees;
}

const escape = (value) => String(value).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function coffeeHeading(coffee) {
  return [coffee.roaster, coffee.name].filter(Boolean).join(' · ');
}

export function coffeeDetails(coffee, inventory = false) {
  const origin = [coffee.region, coffee.country].filter(Boolean).join(', ');
  const fields = [origin, coffee.process, coffee.variety, coffee.roast, coffee.altitude];
  if (inventory) fields.push(coffee.format, coffee.bag && coffee.bag + ' bag');
  const meta = fields.filter(Boolean).map(escape).join(' · ');
  const url = /^https?:\/\//i.test(coffee.source || '') ? coffee.source : '';
  return [
    meta && '<p class="coffee-meta">' + meta + '</p>',
    coffee.producer && '<p>Producer · ' + escape(coffee.producer) + '</p>',
    coffee.notes && '<p>Listed notes · ' + escape(coffee.notes) + '</p>',
    url && '<p><a href="' + escape(url) + '">Product listing</a></p>',
  ].filter(Boolean).join('\n');
}

export function renderSession(body, coffees, markdown) {
  return body.split(/^(?=## )/m).map((section) => {
    if (!/^## Coffee lineup[ \t]*\r?$/m.test(section)) return markdown(section);
    const part = section.replace(/^## Coffee lineup[ \t]*\r?\n?/, '');
    let number = 0;
    return part.split(/^(?=### )/m).map(block => {
      const line = block.match(/^### ([^\r\n]+)\r?\n?/);
      if (!line) return markdown(block);
      const title = line[1];
      const match = title.match(/^\[(.+)\]\(\.\.\/coffees\.md#([^\s)]+)\)$/);
      const coffee = match && coffees.find(({ id }) => id === match[2] || encodeURIComponent(id) === match[2]);
      const heading = coffee ? coffeeHeading(coffee) : (match?.[1] ?? title);
      const prefix = String(++number).padStart(2, '0');
      return '<section class="coffee-entry"><h3 class="coffee-heading">' + prefix + ' / ' + escape(heading) + '</h3>\n\n' +
        (coffee ? coffeeDetails(coffee) : '') + markdown(block.slice(line[0].length)) + '</section>';
    }).join('');
  }).join('');
}
