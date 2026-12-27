interface Options {
  /** Field names in the order they appear; each matches an element id. */
  names: string[];
  validate: (input: Record<string, unknown>) => { errors: Record<string, string> };
  success: string;
  /** Extra values sent with the submission. */
  extra?: Record<string, unknown>;
}

/** Validation, accessible errors and submission for a form posting to /api/contact. */
export function setupForm(form: HTMLFormElement, { names, validate, success, extra }: Options) {
  const status = form.querySelector<HTMLElement>('.status[role]')!;
  const submit = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const started = performance.now();
  const field = (n: string) => form.querySelector<HTMLInputElement>(`#${n}`);
  const values = () => Object.fromEntries(new FormData(form)) as Record<string, unknown>;

  function setError(name: string, text = '') {
    const input = field(name);
    if (!input) return;
    const box = input.closest('.f')!;
    let note = box.querySelector<HTMLElement>('.error');
    const hint = box.querySelector<HTMLElement>('.hint');
    if (text) {
      if (!note) { note = document.createElement('p'); note.className = 'error'; note.id = `${name}-error`; box.append(note); }
      note.textContent = text;
      input.setAttribute('aria-invalid', 'true');
    } else { note?.remove(); input.removeAttribute('aria-invalid'); }
    const ids = [hint?.id, text && `${name}-error`].filter(Boolean).join(' ');
    ids ? input.setAttribute('aria-describedby', ids) : input.removeAttribute('aria-describedby');
  }
  function show(errors: Record<string, string>) {
    names.forEach((n) => setError(n, errors[n]));
    const first = names.find((n) => errors[n]);
    if (first) field(first)!.focus();
    return Boolean(first);
  }
  function say(text: string, bad = false) { status.textContent = text; status.classList.toggle('bad', bad); }

  form.addEventListener('focusout', (e) => {
    const input = e.target as HTMLInputElement;
    if (names.includes(input.name) && ((input.value && input.type !== 'checkbox') || input.hasAttribute('aria-invalid'))) setError(input.name, validate(values()).errors[input.name]);
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    say('');
    if (show(validate(values()).errors)) return;
    submit.disabled = true;
    say('Sending…');
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values(), ...extra, elapsed: Math.round(performance.now() - started) }) });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.ok) { form.reset(); say(success); status.focus(); }
      else if (result.errors) { say('Please correct the highlighted fields.', true); show(result.errors); }
      else say(`${result.error ?? 'We could not send this.'} Your details are still here. You can also email ${form.dataset.email}.`, true);
    } catch {
      say(`We could not reach the server. Check your connection and try again, or email ${form.dataset.email}.`, true);
    } finally { submit.disabled = false; }
  });
  return { setError, field };
}
