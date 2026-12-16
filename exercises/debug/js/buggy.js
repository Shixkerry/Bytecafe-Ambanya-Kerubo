// Bill Splitter – Part 9 Debug Clinic. This file contains bugs!

const tips = [0, 10, 15, 20];
let selectedTip = 0;

const tipBox = document.querySelector('#tips');
// FIX 2: select the bill field by its actual id.
const billInput = document.querySelector('#bill');
const peopleInput = document.querySelector('#people');
const result = document.querySelector('#result');

// Create one button per tip
// FIX 3: stop at the final valid array index.
for (let i = 0; i < tips.length; i++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tip-btn';
  button.dataset.tip = tips[i];
  button.textContent = `${tips[i]}%`;
  tipBox.append(button);
}

// Remember which tip was clicked
// FIX 4: attach a click listener to each tip button.
for (const button of tipBox.querySelectorAll('.tip-btn')) {
  button.addEventListener('click', (event) => {
    selectedTip = Number(event.currentTarget.dataset.tip);
    for (const b of tipBox.querySelectorAll('.tip-btn')) {
      b.classList.toggle('selected', b === event.currentTarget);
    }
  });
}

// Round to whole shillings
// FIX 5: return the rounded number.
const round = (x) => Math.round(x);

const formatKsh = (amount) => `KSh ${amount.toLocaleString('en-KE')}`;

// FIX 6: use the correctly spelled event method.
document.querySelector('#split-form').addEventListener('submit', (event) => {
  // FIX 10: keep the form submission on this page.
  event.preventDefault();

  // FIX 7: convert the input string to a number before calculating.
  const bill = Number(billInput.value);
  let people = Number(peopleInput.value);

  // FIX 8: compare the value instead of assigning to it.
  if (people < 1) {
    result.textContent = 'Please enter at least 1 person.';
    return;
  }

  // FIX 9: calculate the total when declaring the constant.
  const total = bill + bill * selectedTip / 100;
  const each = round(total / people);

  // FIX 11: use the correctly spelled textContent property.
  result.textContent = `Total with ${selectedTip}% tip: ${formatKsh(total)} – each person pays ${formatKsh(each)}`;
});
