/* ============================================================
   EGGMONG World hub — buddy picker for the homepage #sample section
   ------------------------------------------------------------
   Tapping a buddy highlights it and passes ?buddy=<id> to the
   Ocean World, City & Vehicles, Princess Room and Ice Cream & Color Land
   links so the chosen buddy is already picked on the next page. Kept in memory and the
   URL only — nothing is stored on the device.
   ============================================================ */
(function () {
  'use strict';

  var hub = document.getElementById('worlds');
  if (!hub) return;

  var chips = Array.prototype.slice.call(hub.querySelectorAll('.buddy-chip[data-buddy]'));
  var note = document.getElementById('buddyPickNote');
  var links = {
    ocean: hub.querySelector('[data-world-link="ocean"]'),
    vehicles: hub.querySelector('[data-world-link="vehicles"]'),
    princess: hub.querySelector('[data-world-link="princess"]'),
    icecream: hub.querySelector('[data-world-link="icecream"]')
  };
  var BASES = {
    ocean: './talk/ocean/',
    vehicles: './talk/vehicles/',
    princess: './talk/princess/',
    icecream: './talk/icecream/'
  };
  var names = {};

  chips.forEach(function (chip) {
    var label = chip.querySelector('.buddy-chip-name');
    names[chip.getAttribute('data-buddy')] = label ? label.textContent.trim() : '';
  });

  var picked = null;

  function render() {
    chips.forEach(function (chip) {
      chip.setAttribute('aria-pressed', chip.getAttribute('data-buddy') === picked ? 'true' : 'false');
    });

    var world;
    for (world in BASES) {
      if (!Object.prototype.hasOwnProperty.call(BASES, world) || !links[world]) continue;
      links[world].setAttribute('href', BASES[world] + (picked ? '?buddy=' + encodeURIComponent(picked) : ''));
    }

    if (note) {
      if (picked) {
        note.textContent = '\u2713 ' + names[picked] + ' is coming with you! Pick a world below to start playing.';
        note.classList.add('is-set');
      } else {
        note.textContent = 'Tap a buddy to bring them along \u2014 or jump straight into a world!';
        note.classList.remove('is-set');
      }
    }

    /* keep the choice in the address bar too (no history entry, no hash change) */
    try {
      var u = new URL(window.location.href);
      if (picked) u.searchParams.set('buddy', picked); else u.searchParams.delete('buddy');
      window.history.replaceState(null, '', u.toString());
    } catch (e) {}
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var id = chip.getAttribute('data-buddy');
      picked = (picked === id) ? null : id;
      render();
    });
  });

  /* ?buddy=<id> on the homepage itself (for example a shared link) */
  var initial = '';
  try {
    initial = (new URLSearchParams(window.location.search).get('buddy') || '').trim().toLowerCase();
  } catch (e) {
    initial = '';
  }
  if (initial && Object.prototype.hasOwnProperty.call(names, initial)) picked = initial;

  render();
})();
