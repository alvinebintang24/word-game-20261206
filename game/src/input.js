// Lantern Words — input. One file, one job: turn keyboard and mouse into
// a small queue of game intents the main loop drains each frame.
export function createInput(canvas) {
  const input = {
    clicks: [], // {x, y} in canvas pixels
    keys: [], // single characters / named keys, in order
  };

  function canvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = canvasPoint(event.clientX, event.clientY);
    input.clicks.push(p);
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'Enter' || key === 'Backspace' || key === 'Escape') {
      event.preventDefault();
      input.keys.push(key);
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      // Letters, including H, R and M: main.js decides whether the letter
      // types into the word or fires its hotkey.
      input.keys.push(key.toUpperCase());
      return;
    }
  });

  return input;
}

// Drain the queues into plain arrays, emptying them as we go.
export function drain(input) {
  const clicks = input.clicks.splice(0, input.clicks.length);
  const keys = input.keys.splice(0, input.keys.length);
  return { clicks, keys };
}
