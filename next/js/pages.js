// Pages. Every page lives inside the same frame (index.html): the manila journal page, which scrolls, with the
// inside-cover menu underneath that opens by turning the page from the top-left corner. A page only supplies what's
// written on it: a title (the handwritten heading) and a render(el) that fills #page.
// Nothing is designed yet for the pages themselves; each one gets built one step at a time.
export const PAGES = {
  // Today: the landscape on a torn piece of watercolor paper, taped in (approved option A). Baked into one image.
  today: { title: 'Today', render: el => { el.innerHTML = '<img class="scene-card" src="assets/today-scene.webp" width="390" height="430" alt="Lake, cabin and mountains, taped into the journal" decoding="async">'; } },
  todo:  { title: 'To-dos', render: el => { el.innerHTML = ''; } },
  sched: { title: 'Schedule', render: el => { el.innerHTML = ''; } },
  theo:  { title: 'Theocratic', render: el => { el.innerHTML = ''; } },
  money: { title: 'Finances', render: el => { el.innerHTML = ''; } },
};

// show a page in the frame: set its heading, draw its contents, start at the top
export function showPage(key) {
  const p = PAGES[key] || PAGES.today;
  document.getElementById('where').textContent = p.title;
  p.render(document.getElementById('page'));
  document.getElementById('content').scrollTop = 0;
  document.title = `${p.title} · Field Notes`;
}
