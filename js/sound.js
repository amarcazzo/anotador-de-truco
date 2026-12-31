// The voice that says "pay-per-view". Web Audio starts at once and does not stop the phone's music.

let file = null;
let audio = null;
let clip = null;
let playing = null;

// Fetched ahead, so the first tap does not wait for it.
export function loadVoice() {
  file ??= fetch('audio/pay-per-view.mp3').then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.arrayBuffer();
  });
  file.catch(() => { file = null; }); // tried again on the next tap
}

export async function playVoice() {
  try {
    // Phones only allow sound that starts inside a tap, so this comes before any waiting.
    audio ??= new AudioContext();
    if (audio.state !== 'running') audio.resume();
    if (!clip) {
      loadVoice();
      clip = await audio.decodeAudioData((await file).slice(0));
    }
    playing?.stop(); // tapping again starts over
    playing = audio.createBufferSource();
    playing.buffer = clip;
    playing.connect(audio.destination);
    playing.start();
  } catch (error) {
    console.warn('Sin sonido:', error);
  }
}
