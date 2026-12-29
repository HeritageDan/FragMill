/** In-app replacement for window.confirm. Resolves true only if the person presses Confirm. */
export function confirmDialog(message: string): Promise<boolean> {
  const fr = /[éèàç]|Voulez|Supprimer/.test(message);
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'app-confirm';
    const p = document.createElement('p');
    p.textContent = message;
    const row = document.createElement('div');
    const make = (label: string, value: string) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.value = value;
      b.onclick = () => d.close(value);
      row.appendChild(b);
    };
    make(fr ? 'Annuler' : 'Cancel', 'no');
    make(fr ? 'Confirmer' : 'Confirm', 'yes');
    d.append(p, row);
    d.onclose = () => { d.remove(); resolve(d.returnValue === 'yes'); };
    document.body.appendChild(d);
    d.showModal();
  });
}
