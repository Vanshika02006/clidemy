import { $, toast, cheer } from "./app.js";
import { RIYA_PORTRAIT, DR_ROOT } from "./components.js";

$("#picRiya").innerHTML = RIYA_PORTRAIT;
$("#picRoot").innerHTML = DR_ROOT;

// Contact form: validates, then opens the visitor's email app with the message filled in.
// (Swap for a form backend such as Formspree or Netlify Forms when going live.)
$("#contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#cName"), email = $("#cEmail"), msg = $("#cMsg"), out = $("#cOut");
  for (const f of [name, email, msg]) {
    if (!f.value.trim() || !f.checkValidity()) {
      out.textContent = `Please fill in ${f.labels[0].textContent.toLowerCase()} 🙂`;
      f.focus(); return;
    }
  }
  const subject = `[${$("#cRole").value}] Message from ${name.value.trim()}`;
  const body = `${msg.value.trim()}\n\n— ${name.value.trim()} (${email.value.trim()})`;
  location.href = `mailto:hello@clidemy.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  out.textContent = "✉️ Your email app is opening with the message ready to send!";
  cheer(); toast("💌 Thanks for reaching out!");
});
