const byId = (id) => document.getElementById(id);

// Phone and tablet menu
const toggle = byId('menu-toggle');
const menu = byId('menu');
const setMenu = (open) => {
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
};
toggle.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

// Journey types: the chosen one names the trips below it
const kinds = [...document.querySelectorAll('.kind')];
let currentKind = kinds[0].dataset.kind;
kinds.forEach((button) => {
  button.addEventListener('click', () => {
    currentKind = button.dataset.kind;
    kinds.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    byId('trips-title').textContent = currentKind;
    document.querySelectorAll('.trip-list').forEach((list) => {
      list.hidden = list.dataset.kind !== currentKind;
    });
  });
});
let suggestedWish = '';
document.querySelectorAll('.trip a').forEach((link) => {
  link.addEventListener('click', () => {
    showForm(true);
    byId('kind').value = currentKind;
    // Mention the trip, but never overwrite what the visitor typed
    const wishes = byId('wishes');
    if (wishes.value === suggestedWish) {
      suggestedWish = `I'd like to know more about "${link.dataset.trip}".`;
      wishes.value = suggestedWish;
    }
  });
});

// Inquiry form. It isn't connected to an inbox yet, so nothing is sent or stored.
const form = byId('inquiry');
const error = byId('form-error');
const showForm = (visible) => {
  form.hidden = !visible;
  byId('sent').hidden = visible;
};
const fail = (field, message) => {
  error.textContent = message;
  error.hidden = false;
  byId(field).focus();
};
byId('send').addEventListener('click', () => {
  const name = byId('name').value.trim();
  if (!name) return fail('name', 'Please add your name so we know who to reply to.');
  if (!/^\S+@\S+\.\S+$/.test(byId('email').value.trim())) {
    return fail('email', 'Please add a full email address, such as name@example.com.');
  }
  error.hidden = true;
  byId('sent-title').textContent = `Thank you, ${name}`;
  showForm(false);
});
byId('again').addEventListener('click', () => {
  form.reset();
  suggestedWish = '';
  showForm(true);
});
