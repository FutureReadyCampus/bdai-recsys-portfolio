'use strict';

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(index, focus = false) {
  tabs.forEach((tab, i) => {
    const selected = i === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    if (selected && focus) tab.focus();
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(index));
  tab.addEventListener('keydown', event => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectTab(next, true);
  });
});

const customer = document.getElementById('customer');
const risk = document.getElementById('risk_level');
const count = document.getElementById('recommendation_count');
const status = document.getElementById('status');
const regions = new Map([...document.querySelectorAll('[data-live]')].map(el => [Number(el.dataset.live), el]));
const stateData = fetch('states.json').then(response => {
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
});

function rangeLabel(input, value) {
  const position = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100;
  const wrapper = input.closest('.range-control');
  wrapper.style.setProperty('--progress', `${position}%`);
  wrapper.querySelector('output').textContent = value;
  input.setAttribute('aria-valuetext', value);
}

let revision = 0;
async function render() {
  const requested = ++revision;
  try {
    const { levels, pieces, states } = await stateData;
    if (requested !== revision) return;
    const blocks = states[`${customer.value}/${risk.value}/${count.value}`];
    if (!blocks || blocks.length !== regions.size) throw new Error('추천 결과가 없습니다.');
    rangeLabel(risk, levels[Number(risk.value)]);
    rangeLabel(count, count.value);
    blocks.forEach((ids, index) => {
      const element = regions.get(index);
      const markup = ids.map(id => pieces[id]).join('');
      if (element.innerHTML !== markup) element.innerHTML = markup;
    });
    status.hidden = true;
  } catch (error) {
    status.textContent = '추천 결과를 불러오지 못했습니다. 페이지를 새로고침해 주세요.';
    status.hidden = false;
    console.error(error);
  }
}
customer.addEventListener('change', render);
risk.addEventListener('input', render);
count.addEventListener('input', render);
// Load all small, precomputed states before the first interaction.
render();
