const timestamp = document.querySelector('#timestamp');

if (timestamp) {
  const renderedAt = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'full',
    timeStyle: 'long',
  }).format(new Date());

  timestamp.textContent = `Client-side JavaScript rendered successfully at ${renderedAt}.`;
}
