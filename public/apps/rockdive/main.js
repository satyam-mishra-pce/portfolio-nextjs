for (const button of document.querySelectorAll('[data-copy]')) {
  let timer;
  button.addEventListener('click', async () => {
    const from = document.getElementById(button.dataset.copy);
    try { await navigator.clipboard.writeText(from.textContent); button.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(from); button.textContent = 'Selected'; }
    clearTimeout(timer); timer = setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  });
}
