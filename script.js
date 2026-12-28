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

// The sun rises when the story comes into view, unless the visitor prefers less motion
const dawn = byId('dawn');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  dawn.classList.add('waiting');
  new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    dawn.classList.remove('waiting');
    observer.disconnect();
  }, { threshold: 0.35 }).observe(dawn);
}

// Map: light up the open trip's stops, its sailing stretch and the legs between
const cruiseStops = ['luxor', 'edfu', 'komombo', 'aswan'];
const position = (name) => {
  const { e, f } = document.querySelector(`[data-stop="${name}"]`).transform.baseVal.consolidate().matrix;
  return { x: e, y: f };
};
const showRoute = (trip) => {
  const stops = trip.dataset.stops.split(' ');
  const sails = 'sails' in trip.dataset;
  document.querySelectorAll('.stop').forEach((stop) => {
    stop.classList.toggle('on', stops.includes(stop.dataset.stop));
  });
  byId('sail').classList.toggle('on', sails);
  byId('legs').replaceChildren(...stops.slice(1).flatMap((name, i) => {
    if (sails && cruiseStops.includes(name) && cruiseStops.includes(stops[i])) return [];
    const from = position(stops[i]);
    const to = position(name);
    const bendX = (from.x + to.x) / 2 + (to.y - from.y) * 0.16;
    const bendY = (from.y + to.y) / 2 - (to.x - from.x) * 0.16;
    const leg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    leg.setAttribute('d', `M${from.x} ${from.y}Q${bendX} ${bendY} ${to.x} ${to.y}`);
    return [leg];
  }));
  byId('map').setAttribute('aria-label', `Map of Egypt showing ${trip.querySelector('.trip-name').textContent}`);
};

// One trip is open at a time, and the open one is on the map
document.querySelectorAll('.trip').forEach((trip) => {
  trip.addEventListener('toggle', () => {
    if (!trip.open || trip.parentElement.hidden) return;
    trip.parentElement.querySelectorAll('.trip[open]').forEach((other) => {
      if (other !== trip) other.open = false;
    });
    showRoute(trip);
  });
});

// Journey types
const kinds = [...document.querySelectorAll('.kind')];
let currentKind = kinds[0].dataset.kind;
kinds.forEach((button) => {
  button.addEventListener('click', () => {
    currentKind = button.dataset.kind;
    kinds.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    byId('trips-title').textContent = currentKind;
    document.querySelectorAll('.trip-list').forEach((list) => {
      list.hidden = list.dataset.kind !== currentKind;
      if (list.hidden) return;
      const trip = list.querySelector('.trip[open]') || list.querySelector('.trip');
      trip.open = true;
      showRoute(trip);
    });
  });
});
showRoute(document.querySelector('.trip'));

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

// Hero video: plays unless the visitor asked for reduced motion, who sees the still lotus
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  byId('hero-video').play().catch(() => {});
}
