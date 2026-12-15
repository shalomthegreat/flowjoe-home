// One contact form for the whole site. Anything with data-contact="alpha|partnership|shalom|daniel|general" opens it,
// and so does an address ending in #contact. Messages go to support through the flowjoe-contact function.
(function () {
  "use strict";
  const ENDPOINT = "https://gwgniaqhsljzwffqhfgb.supabase.co/functions/v1/flowjoe-contact";
  const TOPICS = {
    alpha: {title: "Ask for an alpha code.", intro: "Tell us a little about what you’d like to use FlowJoe for."},
    partnership: {title: "Talk to us.", intro: "Tell us what you have in mind and who you’re helping."},
    shalom: {title: "Message Shalom.", intro: "Ask a question or tell Shalom what’s on your mind."},
    daniel: {title: "Message Daniel.", intro: "Ask a question or tell Daniel what’s on your mind."},
    general: {title: "Send us a message.", intro: "Ask a question or tell us what’s on your mind."}
  };
  document.body.insertAdjacentHTML("beforeend", `<dialog class="alpha-dialog contact-dialog" id="contact-dialog" aria-labelledby="contact-title" aria-describedby="contact-intro">
  <button type="button" class="modal__close" aria-label="Close contact window"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
  <h2 id="contact-title" tabindex="-1"></h2>
  <p class="alpha-intro" id="contact-intro"></p>
  <form>
    <div><label for="contact-email">Your email</label><input id="contact-email" name="email" type="email" maxlength="254" autocomplete="email" required /></div>
    <div><label for="contact-message">Message</label><textarea id="contact-message" name="message" maxlength="4000" required></textarea></div>
    <div class="contact-dialog__trap" aria-hidden="true"><label for="contact-website">Website</label><input id="contact-website" name="website" tabindex="-1" autocomplete="off" /></div>
    <p class="alpha-status" role="alert"></p>
    <button class="btn btn--primary" type="submit">Send message</button>
  </form>
</dialog>`);
  const dialog = document.getElementById("contact-dialog");
  const form = dialog.querySelector("form");
  const title = document.getElementById("contact-title");
  const intro = document.getElementById("contact-intro");
  const status = dialog.querySelector(".alpha-status");
  const submit = form.querySelector('button[type="submit"]');
  let topic = "general",
    attempt = null;

  function open(next) {
    if (dialog.open) return;
    topic = Object.hasOwn(TOPICS, next) ? next : "general";
    title.textContent = TOPICS[topic].title;
    intro.textContent = TOPICS[topic].intro;
    status.textContent = "";
    form.hidden = false;
    dialog.showModal(); // the browser returns focus to the opener on close
    form.elements.email.focus();
  }
  document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-contact]");
    if (opener) open(opener.dataset.contact);
  });
  dialog.querySelector(".modal__close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => attempt?.abort());
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (attempt) return;
    const controller = (attempt = new AbortController());
    const timeout = setTimeout(() => controller.abort(), 15000);
    submit.disabled = true;
    submit.textContent = "Sending…";
    status.textContent = "";
    try {
      const {email, message, website} = form.elements;
      const address = email.value;
      const response = await fetch(ENDPOINT, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({topic, email: address, message: message.value, website: website.value}), signal: controller.signal, credentials: "omit", cache: "no-store", redirect: "error"});
      const result = await response.json();
      if (response.status === 400) {
        status.textContent = "Please check your email address and message, then try again.";
        return;
      }
      if (!response.ok || result.ok !== true) throw new Error("not sent");
      form.reset();
      form.hidden = true;
      title.textContent = "Message sent.";
      intro.textContent = `Thanks. We’ll reply to ${address}.`;
      title.focus();
    } catch (_) {
      // The typed message stays in the form, so nothing has to be written again.
      status.textContent = "We couldn’t send your message. Please try again, or write to support@flowjoe.app.";
    } finally {
      clearTimeout(timeout);
      attempt = null;
      submit.disabled = false;
      submit.textContent = "Send message";
    }
  });
  if (location.hash === "#contact") open("general");
})();
